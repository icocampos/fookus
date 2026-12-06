import { createDatabaseId } from '../ids'

import type {
  DailyFocusActivity,
  FinalizedSessionInput,
  FocusMode,
  FocusStatistics,
  SessionHistoryFilter,
  SessionHistoryItem,
  SessionRepository,
  StatisticsPeriodBoundaries,
} from './types'
import type { SQLiteDatabase } from 'expo-sqlite'

interface SessionHistoryDatabaseRow {
  readonly id: string
  readonly categoryId: string | null
  readonly categoryName: string | null
  readonly mode: FocusMode
  readonly status: 'completed' | 'cancelled'
  readonly startedAt: number
  readonly endedAt: number
  readonly completedAt: number | null
  readonly focusDurationMs: number
  readonly breakDurationMs: number
  readonly targetDurationMs: number | null
  readonly completedCycles: number
}

interface AggregateStatisticsRow {
  readonly dailyFocusDurationMs: number | null
  readonly weeklyFocusDurationMs: number | null
  readonly monthlyFocusDurationMs: number | null
  readonly completedSessions: number
  readonly averageSessionDurationMs: number | null
}

interface LocalDateRow {
  readonly localDate: string
}

interface DailyActivityDatabaseRow {
  readonly localDate: string
  readonly focusDurationMs: number
  readonly completedSessions: number
}

const asNonNegativeInteger = (value: number): number =>
  Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0

const localDateToDayNumber = (localDate: string): number => {
  const [year, month, day] = localDate.split('-').map(Number)

  if (!year || !month || !day) {
    throw new Error(`Invalid local date: ${localDate}`)
  }

  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000)
}

const calculateStreaks = (
  dateRows: readonly LocalDateRow[],
  todayLocalDate: string,
): Pick<FocusStatistics, 'currentStreakDays' | 'bestStreakDays'> => {
  const uniqueDayNumbers = [
    ...new Set(
      dateRows.map(({ localDate }) => localDateToDayNumber(localDate)),
    ),
  ].sort((left, right) => left - right)

  if (uniqueDayNumbers.length === 0) {
    return { currentStreakDays: 0, bestStreakDays: 0 }
  }

  let bestStreakDays = 1
  let runningStreak = 1

  for (let index = 1; index < uniqueDayNumbers.length; index += 1) {
    runningStreak =
      uniqueDayNumbers[index]! === uniqueDayNumbers[index - 1]! + 1
        ? runningStreak + 1
        : 1
    bestStreakDays = Math.max(bestStreakDays, runningStreak)
  }

  const today = localDateToDayNumber(todayLocalDate)
  const latest = uniqueDayNumbers[uniqueDayNumbers.length - 1]!

  if (latest < today - 1) {
    return { currentStreakDays: 0, bestStreakDays }
  }

  let currentStreakDays = 1

  for (let index = uniqueDayNumbers.length - 1; index > 0; index -= 1) {
    if (uniqueDayNumbers[index - 1]! !== uniqueDayNumbers[index]! - 1) {
      break
    }

    currentStreakDays += 1
  }

  return { currentStreakDays, bestStreakDays }
}

export class SQLiteSessionRepository implements SessionRepository {
  public constructor(private readonly database: SQLiteDatabase) {}

  public saveFinalized(session: FinalizedSessionInput): Promise<boolean> {
    const now = Date.now()
    const version = session.version ?? 1
    let inserted = false

    this.database.withTransactionSync(() => {
      const result = this.database.runSync(
        `INSERT OR IGNORE INTO focus_sessions (
          id, user_id, category_id, mode, status, started_at, ended_at, completed_at,
          cancelled_at, focus_duration_ms, break_duration_ms, paused_duration_ms,
          target_duration_ms, completed_cycles, created_at, updated_at, version
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        session.id,
        session.userId,
        session.categoryId ?? null,
        session.mode,
        session.status,
        session.startedAt,
        session.endedAt,
        session.completedAt ?? null,
        session.cancelledAt ?? null,
        asNonNegativeInteger(session.focusDurationMs),
        asNonNegativeInteger(session.breakDurationMs),
        asNonNegativeInteger(session.pausedDurationMs),
        session.targetDurationMs == null
          ? null
          : asNonNegativeInteger(session.targetDurationMs),
        asNonNegativeInteger(session.completedCycles),
        now,
        now,
        version,
      )

      inserted = result.changes > 0

      if (inserted) {
        for (const interval of session.intervals) {
          this.database.runSync(
            `INSERT INTO session_intervals (
              id, user_id, session_id, kind, started_at, ended_at, duration_ms,
              sequence, created_at, updated_at, version
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            interval.id,
            session.userId,
            session.id,
            interval.kind,
            interval.startedAt,
            interval.endedAt,
            asNonNegativeInteger(interval.durationMs),
            interval.sequence,
            now,
            now,
            version,
          )
        }

        this.enqueueSyncOperation({
          id: createDatabaseId(),
          userId: session.userId,
          entityId: session.id,
          operation: 'upsert',
          payloadJson: JSON.stringify(session),
          idempotencyKey: `focus-session:${session.id}:upsert:${version}`,
          now,
        })
      }

      this.database.runSync(
        'DELETE FROM active_sessions WHERE user_id = ? AND id = ?',
        session.userId,
        session.id,
      )
    })

    return Promise.resolve(inserted)
  }

  public async listHistory(
    filter: SessionHistoryFilter,
  ): Promise<SessionHistoryItem[]> {
    const clauses = ['sessions.user_id = ?', 'sessions.deleted_at IS NULL']
    const parameters: (string | number)[] = [filter.userId]

    if (filter.fromUtcMs !== undefined) {
      clauses.push('sessions.started_at >= ?')
      parameters.push(filter.fromUtcMs)
    }

    if (filter.toUtcMs !== undefined) {
      clauses.push('sessions.started_at < ?')
      parameters.push(filter.toUtcMs)
    }

    if (filter.mode) {
      clauses.push('sessions.mode = ?')
      parameters.push(filter.mode)
    }

    if (filter.status) {
      clauses.push('sessions.status = ?')
      parameters.push(filter.status)
    }

    const limit = Math.min(Math.max(filter.limit ?? 50, 1), 200)
    const offset = Math.max(filter.offset ?? 0, 0)
    parameters.push(limit, offset)

    return this.database.getAllAsync<SessionHistoryDatabaseRow>(
      `SELECT
        sessions.id,
        sessions.category_id AS categoryId,
        categories.name AS categoryName,
        sessions.mode,
        sessions.status,
        sessions.started_at AS startedAt,
        sessions.ended_at AS endedAt,
        sessions.completed_at AS completedAt,
        sessions.focus_duration_ms AS focusDurationMs,
        sessions.break_duration_ms AS breakDurationMs,
        sessions.target_duration_ms AS targetDurationMs,
        sessions.completed_cycles AS completedCycles
      FROM focus_sessions AS sessions
      LEFT JOIN categories ON categories.id = sessions.category_id
        AND categories.user_id = sessions.user_id
        AND categories.deleted_at IS NULL
      WHERE ${clauses.join(' AND ')}
      ORDER BY sessions.started_at DESC
      LIMIT ? OFFSET ?`,
      parameters,
    )
  }

  public delete(
    userId: string,
    sessionId: string,
    deletedAt = Date.now(),
  ): Promise<boolean> {
    let deleted = false

    this.database.withTransactionSync(() => {
      const result = this.database.runSync(
        `UPDATE focus_sessions
        SET deleted_at = ?, updated_at = ?, version = version + 1
        WHERE id = ? AND user_id = ? AND deleted_at IS NULL`,
        deletedAt,
        deletedAt,
        sessionId,
        userId,
      )
      deleted = result.changes > 0

      if (deleted) {
        this.enqueueSyncOperation({
          id: createDatabaseId(),
          userId,
          entityId: sessionId,
          operation: 'delete',
          payloadJson: null,
          idempotencyKey: `focus-session:${sessionId}:delete:${deletedAt}`,
          now: deletedAt,
        })
      }
    })

    return Promise.resolve(deleted)
  }

  public async getStatistics(
    userId: string,
    boundaries: StatisticsPeriodBoundaries,
  ): Promise<FocusStatistics> {
    const aggregate = await this.database.getFirstAsync<AggregateStatisticsRow>(
      `SELECT
        SUM(CASE WHEN completed_at >= ? THEN focus_duration_ms ELSE 0 END)
          AS dailyFocusDurationMs,
        SUM(CASE WHEN completed_at >= ? THEN focus_duration_ms ELSE 0 END)
          AS weeklyFocusDurationMs,
        SUM(CASE WHEN completed_at >= ? THEN focus_duration_ms ELSE 0 END)
          AS monthlyFocusDurationMs,
        COUNT(*) AS completedSessions,
        AVG(focus_duration_ms) AS averageSessionDurationMs
      FROM focus_sessions
      WHERE user_id = ?
        AND status = 'completed'
        AND deleted_at IS NULL
        AND completed_at IS NOT NULL
        AND completed_at <= ?`,
      boundaries.dayStartUtcMs,
      boundaries.weekStartUtcMs,
      boundaries.monthStartUtcMs,
      userId,
      boundaries.nowUtcMs,
    )
    const dateRows = await this.database.getAllAsync<LocalDateRow>(
      `SELECT DISTINCT strftime(
        '%Y-%m-%d', completed_at / 1000, 'unixepoch', 'localtime'
      ) AS localDate
      FROM focus_sessions
      WHERE user_id = ?
        AND status = 'completed'
        AND deleted_at IS NULL
        AND completed_at IS NOT NULL
        AND focus_duration_ms > 0
      ORDER BY localDate ASC`,
      userId,
    )
    const streaks = calculateStreaks(dateRows, boundaries.todayLocalDate)

    return {
      dailyFocusDurationMs: asNonNegativeInteger(
        aggregate?.dailyFocusDurationMs ?? 0,
      ),
      weeklyFocusDurationMs: asNonNegativeInteger(
        aggregate?.weeklyFocusDurationMs ?? 0,
      ),
      monthlyFocusDurationMs: asNonNegativeInteger(
        aggregate?.monthlyFocusDurationMs ?? 0,
      ),
      completedSessions: asNonNegativeInteger(
        aggregate?.completedSessions ?? 0,
      ),
      averageSessionDurationMs: asNonNegativeInteger(
        aggregate?.averageSessionDurationMs ?? 0,
      ),
      ...streaks,
    }
  }

  public async getDailyActivity(
    userId: string,
    fromUtcMs: number,
    toUtcMs: number,
  ): Promise<DailyFocusActivity[]> {
    return this.database.getAllAsync<DailyActivityDatabaseRow>(
      `SELECT
        strftime('%Y-%m-%d', completed_at / 1000, 'unixepoch', 'localtime') AS localDate,
        SUM(focus_duration_ms) AS focusDurationMs,
        COUNT(*) AS completedSessions
      FROM focus_sessions
      WHERE user_id = ?
        AND status = 'completed'
        AND deleted_at IS NULL
        AND completed_at >= ?
        AND completed_at < ?
      GROUP BY localDate
      ORDER BY localDate ASC`,
      userId,
      fromUtcMs,
      toUtcMs,
    )
  }

  private enqueueSyncOperation(input: {
    readonly id: string
    readonly userId: string
    readonly entityId: string
    readonly operation: 'upsert' | 'delete'
    readonly payloadJson: string | null
    readonly idempotencyKey: string
    readonly now: number
  }): void {
    this.database.runSync(
      `INSERT OR IGNORE INTO sync_queue (
        id, user_id, entity_type, entity_id, operation, payload_json,
        idempotency_key, attempt_count, next_attempt_at, created_at, updated_at
      ) VALUES (?, ?, 'focus-session', ?, ?, ?, ?, 0, ?, ?, ?)`,
      input.id,
      input.userId,
      input.entityId,
      input.operation,
      input.payloadJson,
      input.idempotencyKey,
      input.now,
      input.now,
      input.now,
    )
  }
}

export { calculateStreaks }
