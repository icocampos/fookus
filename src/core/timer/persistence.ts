import type {
  CancellationReason,
  FocusMode,
  FocusSessionState,
  FocusTimerConfiguration,
  SessionPhase,
  SessionStatus,
} from './types'

const FOCUS_MODES: readonly FocusMode[] = ['pomodoro', 'free', 'deep-focus']
const SESSION_STATUSES: readonly SessionStatus[] = [
  'idle',
  'running',
  'paused',
  'completed',
  'cancelled',
]
const SESSION_PHASES: readonly SessionPhase[] = [
  'focus',
  'short-break',
  'long-break',
]
const CANCELLATION_REASONS: readonly CancellationReason[] = [
  'user',
  'early-termination',
  'emergency',
]

export function serializeFocusSession(state: FocusSessionState): string {
  return JSON.stringify(state)
}

export function parseFocusSession(
  serializedState: string,
): FocusSessionState | null {
  try {
    const value: unknown = JSON.parse(serializedState)
    return isFocusSessionState(value) ? value : null
  } catch {
    return null
  }
}

export function isFocusSessionState(
  value: unknown,
): value is FocusSessionState {
  if (!isRecord(value) || !isTimerConfiguration(value.configuration)) {
    return false
  }

  const hasValidAnchor =
    value.status === 'running'
      ? isTimestamp(value.anchorAtMs)
      : value.anchorAtMs === null
  const hasValidStart =
    value.status === 'idle'
      ? value.startedAtMs === null
      : isTimestamp(value.startedAtMs)

  return (
    value.schemaVersion === 1 &&
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    isMember(value.mode, FOCUS_MODES) &&
    isMember(value.status, SESSION_STATUSES) &&
    isMember(value.phase, SESSION_PHASES) &&
    isTimestamp(value.createdAtMs) &&
    hasValidStart &&
    isNullableTimestamp(value.completedAtMs) &&
    isNullableTimestamp(value.cancelledAtMs) &&
    (value.cancellationReason === null ||
      isMember(value.cancellationReason, CANCELLATION_REASONS)) &&
    hasValidAnchor &&
    isNullableTimestamp(value.pausedAtMs) &&
    isNonNegativeInteger(value.phaseElapsedMs) &&
    isNonNegativeInteger(value.focusElapsedMs) &&
    isNonNegativeInteger(value.breakElapsedMs) &&
    isNonNegativeInteger(value.completedFocusCycles) &&
    isNonNegativeInteger(value.transitionCount) &&
    isNonNegativeInteger(value.eventSequence) &&
    isNonNegativeInteger(value.clockAdjustmentCount)
  )
}

function isTimerConfiguration(
  value: unknown,
): value is FocusTimerConfiguration {
  return (
    isRecord(value) &&
    isPositiveInteger(value.focusDurationMs) &&
    isPositiveInteger(value.shortBreakDurationMs) &&
    isPositiveInteger(value.longBreakDurationMs) &&
    isPositiveInteger(value.longBreakEvery) &&
    typeof value.autoStartBreaks === 'boolean' &&
    typeof value.autoStartFocus === 'boolean' &&
    (value.targetDurationMs === null ||
      isPositiveInteger(value.targetDurationMs))
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isTimestamp(value: unknown): value is number {
  return isNonNegativeInteger(value)
}

function isNullableTimestamp(value: unknown): value is number | null {
  return value === null || isTimestamp(value)
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function isMember<T extends string>(
  value: unknown,
  values: readonly T[],
): value is T {
  return typeof value === 'string' && values.some((item) => item === value)
}
