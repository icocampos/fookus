import type { FocusMode, FocusTimerConfiguration } from './types'

const MINUTE_MS = 60_000

const SHARED_DEFAULTS = {
  shortBreakDurationMs: 5 * MINUTE_MS,
  longBreakDurationMs: 15 * MINUTE_MS,
  longBreakEvery: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
  targetDurationMs: null,
} as const

export const DEFAULT_TIMER_CONFIGURATIONS: Readonly<
  Record<FocusMode, FocusTimerConfiguration>
> = {
  pomodoro: {
    ...SHARED_DEFAULTS,
    focusDurationMs: 25 * MINUTE_MS,
  },
  free: {
    ...SHARED_DEFAULTS,
    focusDurationMs: 25 * MINUTE_MS,
  },
  'deep-focus': {
    ...SHARED_DEFAULTS,
    focusDurationMs: 50 * MINUTE_MS,
  },
}

export function createTimerConfiguration(
  mode: FocusMode,
  overrides: Partial<FocusTimerConfiguration> = {},
): FocusTimerConfiguration {
  const configuration = {
    ...DEFAULT_TIMER_CONFIGURATIONS[mode],
    ...overrides,
  }

  validateDuration(configuration.focusDurationMs, 'focusDurationMs')
  validateDuration(configuration.shortBreakDurationMs, 'shortBreakDurationMs')
  validateDuration(configuration.longBreakDurationMs, 'longBreakDurationMs')

  if (
    !Number.isSafeInteger(configuration.longBreakEvery) ||
    configuration.longBreakEvery < 1
  ) {
    throw new RangeError('longBreakEvery must be a positive integer')
  }

  if (configuration.targetDurationMs !== null) {
    validateDuration(configuration.targetDurationMs, 'targetDurationMs')
  }

  return configuration
}

function validateDuration(value: number, field: string): void {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new RangeError(`${field} must be a positive integer in milliseconds`)
  }
}
