export type FocusMode = 'pomodoro' | 'free' | 'deep-focus'
export type SessionStatus =
  'idle' | 'running' | 'paused' | 'completed' | 'cancelled'
export type SessionPhase = 'focus' | 'short-break' | 'long-break'
export type SessionIntervalKind = SessionPhase | 'paused'

export interface LocalProfile {
  readonly id: string
  readonly authUserId: string | null
  readonly displayName: string | null
  readonly createdAt: number
  readonly updatedAt: number
}

export type ThemePreference = 'system' | 'light' | 'dark'

export interface UserSettings {
  readonly userId: string
  readonly language: string | null
  readonly followsSystemLanguage: boolean
  readonly theme: ThemePreference
  readonly notificationsEnabled: boolean
  readonly keepAwakeEnabled: boolean
  readonly settings: unknown
  readonly updatedAt: number
}

export interface ActiveSessionSnapshot {
  readonly id: string
  readonly userId: string
  readonly mode: FocusMode
  readonly status: 'running' | 'paused'
  readonly phase: SessionPhase
  readonly startedAt: number
  readonly updatedAt: number
  readonly expiresAt: number | null
  readonly state: unknown
}

export interface StoredActiveSession extends ActiveSessionSnapshot {
  readonly stateJson: string
}

export interface SessionIntervalInput {
  readonly id: string
  readonly kind: SessionIntervalKind
  readonly startedAt: number
  readonly endedAt: number
  readonly durationMs: number
  readonly sequence: number
}

export interface FinalizedSessionInput {
  readonly id: string
  readonly userId: string
  readonly categoryId?: string | null
  readonly mode: FocusMode
  readonly status: 'completed' | 'cancelled'
  readonly startedAt: number
  readonly endedAt: number
  readonly completedAt?: number | null
  readonly cancelledAt?: number | null
  readonly focusDurationMs: number
  readonly breakDurationMs: number
  readonly pausedDurationMs: number
  readonly targetDurationMs?: number | null
  readonly completedCycles: number
  readonly intervals: readonly SessionIntervalInput[]
  readonly version?: number
}

export interface SessionHistoryItem {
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

export interface SessionHistoryFilter {
  readonly userId: string
  readonly fromUtcMs?: number
  readonly toUtcMs?: number
  readonly mode?: FocusMode
  readonly status?: 'completed' | 'cancelled'
  readonly limit?: number
  readonly offset?: number
}

export interface StatisticsPeriodBoundaries {
  readonly dayStartUtcMs: number
  readonly weekStartUtcMs: number
  readonly monthStartUtcMs: number
  readonly nowUtcMs: number
  readonly todayLocalDate: string
}

export interface FocusStatistics {
  readonly dailyFocusDurationMs: number
  readonly weeklyFocusDurationMs: number
  readonly monthlyFocusDurationMs: number
  readonly completedSessions: number
  readonly averageSessionDurationMs: number
  readonly currentStreakDays: number
  readonly bestStreakDays: number
}

export interface DailyFocusActivity {
  readonly localDate: string
  readonly focusDurationMs: number
  readonly completedSessions: number
}

export interface ActiveSessionRepository {
  save(session: ActiveSessionSnapshot): Promise<void>
  getForUser(userId: string): Promise<ActiveSessionSnapshot | null>
  clear(userId: string, sessionId?: string): Promise<boolean>
}

export interface SettingsRepository {
  get(userId: string): Promise<UserSettings | null>
  save(settings: UserSettings): Promise<void>
}

export interface SessionRepository {
  saveFinalized(session: FinalizedSessionInput): Promise<boolean>
  listHistory(filter: SessionHistoryFilter): Promise<SessionHistoryItem[]>
  delete(
    userId: string,
    sessionId: string,
    deletedAt?: number,
  ): Promise<boolean>
  getStatistics(
    userId: string,
    boundaries: StatisticsPeriodBoundaries,
  ): Promise<FocusStatistics>
  getDailyActivity(
    userId: string,
    fromUtcMs: number,
    toUtcMs: number,
  ): Promise<DailyFocusActivity[]>
}
