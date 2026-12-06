export type FocusMode = 'pomodoro' | 'free' | 'deep-focus'

export type SessionStatus =
  'idle' | 'running' | 'paused' | 'completed' | 'cancelled'

export type SessionPhase = 'focus' | 'short-break' | 'long-break'

export type CancellationReason = 'user' | 'early-termination' | 'emergency'

export interface Clock {
  now(): number
}

export interface FocusTimerConfiguration {
  readonly focusDurationMs: number
  readonly shortBreakDurationMs: number
  readonly longBreakDurationMs: number
  readonly longBreakEvery: number
  readonly autoStartBreaks: boolean
  readonly autoStartFocus: boolean
  readonly targetDurationMs: number | null
}

export interface CreateFocusSessionInput {
  readonly id: string
  readonly mode: FocusMode
  readonly configuration?: Partial<FocusTimerConfiguration>
  readonly createdAtMs?: number
}

export interface FocusSessionState {
  readonly schemaVersion: 1
  readonly id: string
  readonly mode: FocusMode
  readonly status: SessionStatus
  readonly phase: SessionPhase
  readonly configuration: FocusTimerConfiguration
  readonly createdAtMs: number
  readonly startedAtMs: number | null
  readonly completedAtMs: number | null
  readonly cancelledAtMs: number | null
  readonly cancellationReason: CancellationReason | null
  readonly anchorAtMs: number | null
  readonly pausedAtMs: number | null
  readonly phaseElapsedMs: number
  readonly focusElapsedMs: number
  readonly breakElapsedMs: number
  readonly completedFocusCycles: number
  readonly transitionCount: number
  readonly eventSequence: number
  readonly clockAdjustmentCount: number
}

export type FocusTimerEventType =
  | 'session-started'
  | 'session-paused'
  | 'session-resumed'
  | 'session-reset'
  | 'session-completed'
  | 'session-cancelled'
  | 'phase-completed'
  | 'phase-changed'
  | 'phase-skipped'
  | 'clock-adjusted'
  | 'action-rejected'

export interface FocusTimerEvent {
  readonly id: string
  readonly type: FocusTimerEventType
  readonly occurredAtMs: number
  readonly phase?: SessionPhase
  readonly previousPhase?: SessionPhase
  readonly cancellationReason?: CancellationReason
  readonly action?: 'pause' | 'reset' | 'skip-break'
}

export interface FocusEngineUpdate {
  readonly state: FocusSessionState
  readonly events: readonly FocusTimerEvent[]
}

export interface FocusTimerSnapshot {
  readonly status: SessionStatus
  readonly mode: FocusMode
  readonly phase: SessionPhase
  readonly phaseElapsedMs: number
  readonly phaseDurationMs: number | null
  readonly remainingMs: number | null
  readonly progress: number | null
  readonly focusElapsedMs: number
  readonly breakElapsedMs: number
  readonly completedFocusCycles: number
}

export interface FocusEngineInspection extends FocusEngineUpdate {
  readonly snapshot: FocusTimerSnapshot
}
