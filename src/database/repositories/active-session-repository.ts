import type {
  ActiveSessionRepository,
  ActiveSessionSnapshot,
  FocusMode,
  SessionPhase,
} from './types'
import type { SQLiteDatabase } from 'expo-sqlite'

interface ActiveSessionDatabaseRow {
  readonly id: string
  readonly userId: string
  readonly mode: FocusMode
  readonly status: 'running' | 'paused'
  readonly phase: SessionPhase
  readonly startedAt: number
  readonly updatedAt: number
  readonly expiresAt: number | null
  readonly stateJson: string
}

const serializeState = (state: unknown): string => {
  const serialized = JSON.stringify(state)

  if (serialized === undefined) {
    throw new Error('Active session state must be JSON serializable')
  }

  return serialized
}

const parseState = (stateJson: string): unknown => JSON.parse(stateJson)

export class SQLiteActiveSessionRepository implements ActiveSessionRepository {
  public constructor(private readonly database: SQLiteDatabase) {}

  public async save(session: ActiveSessionSnapshot): Promise<void> {
    await this.database.runAsync(
      `INSERT INTO active_sessions (
        id, user_id, mode, status, phase, started_at, updated_at, expires_at, state_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        id = excluded.id,
        mode = excluded.mode,
        status = excluded.status,
        phase = excluded.phase,
        started_at = excluded.started_at,
        updated_at = excluded.updated_at,
        expires_at = excluded.expires_at,
        state_json = excluded.state_json`,
      session.id,
      session.userId,
      session.mode,
      session.status,
      session.phase,
      session.startedAt,
      session.updatedAt,
      session.expiresAt,
      serializeState(session.state),
    )
  }

  public async getForUser(
    userId: string,
  ): Promise<ActiveSessionSnapshot | null> {
    const row = await this.database.getFirstAsync<ActiveSessionDatabaseRow>(
      `SELECT
        id,
        user_id AS userId,
        mode,
        status,
        phase,
        started_at AS startedAt,
        updated_at AS updatedAt,
        expires_at AS expiresAt,
        state_json AS stateJson
      FROM active_sessions
      WHERE user_id = ?`,
      userId,
    )

    if (!row) {
      return null
    }

    return {
      id: row.id,
      userId: row.userId,
      mode: row.mode,
      status: row.status,
      phase: row.phase,
      startedAt: row.startedAt,
      updatedAt: row.updatedAt,
      expiresAt: row.expiresAt,
      state: parseState(row.stateJson),
    }
  }

  public async clear(userId: string, sessionId?: string): Promise<boolean> {
    const result = sessionId
      ? await this.database.runAsync(
          'DELETE FROM active_sessions WHERE user_id = ? AND id = ?',
          userId,
          sessionId,
        )
      : await this.database.runAsync(
          'DELETE FROM active_sessions WHERE user_id = ?',
          userId,
        )

    return result.changes > 0
  }
}
