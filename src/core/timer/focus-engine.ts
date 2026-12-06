import { createTimerConfiguration } from './defaults'

import type {
  CancellationReason,
  Clock,
  CreateFocusSessionInput,
  FocusEngineInspection,
  FocusEngineUpdate,
  FocusSessionState,
  FocusTimerEvent,
  FocusTimerEventType,
  FocusTimerSnapshot,
  SessionPhase,
} from './types'

const TERMINAL_STATUSES = new Set(['completed', 'cancelled'])

interface EventDetails {
  readonly phase?: SessionPhase
  readonly previousPhase?: SessionPhase
  readonly cancellationReason?: CancellationReason
  readonly action?: 'pause' | 'reset' | 'skip-break'
}

interface EventEmission {
  readonly state: FocusSessionState
  readonly event: FocusTimerEvent
}

export class FocusEngine {
  public constructor(private readonly clock: Clock) {}

  public createSession(input: CreateFocusSessionInput): FocusSessionState {
    const createdAtMs = input.createdAtMs ?? this.readNow()

    if (!input.id.trim()) {
      throw new Error('A focus session id is required')
    }

    this.validateTimestamp(createdAtMs)

    return {
      schemaVersion: 1,
      id: input.id,
      mode: input.mode,
      status: 'idle',
      phase: 'focus',
      configuration: createTimerConfiguration(input.mode, input.configuration),
      createdAtMs,
      startedAtMs: null,
      completedAtMs: null,
      cancelledAtMs: null,
      cancellationReason: null,
      anchorAtMs: null,
      pausedAtMs: null,
      phaseElapsedMs: 0,
      focusElapsedMs: 0,
      breakElapsedMs: 0,
      completedFocusCycles: 0,
      transitionCount: 0,
      eventSequence: 0,
      clockAdjustmentCount: 0,
    }
  }

  public start(state: FocusSessionState): FocusEngineUpdate {
    if (state.status !== 'idle') {
      return unchanged(state)
    }

    const now = this.readNow()
    const started = {
      ...state,
      status: 'running' as const,
      startedAtMs: now,
      anchorAtMs: now,
      pausedAtMs: null,
    }
    const emission = emitEvent(started, 'session-started', now, {
      phase: started.phase,
    })

    return update(emission.state, [emission.event])
  }

  public pause(state: FocusSessionState): FocusEngineUpdate {
    const now = this.readNow()
    const reconciled = this.reconcileAt(state, now)
    let current = reconciled.state
    const events = [...reconciled.events]

    if (current.status !== 'running') {
      return update(current, events)
    }

    if (current.mode === 'deep-focus') {
      const emission = emitEvent(current, 'action-rejected', now, {
        action: 'pause',
      })
      events.push(emission.event)
      return update(emission.state, events)
    }

    current = {
      ...current,
      status: 'paused',
      anchorAtMs: null,
      pausedAtMs: now,
    }
    const emission = emitEvent(current, 'session-paused', now, {
      phase: current.phase,
    })
    events.push(emission.event)

    return update(emission.state, events)
  }

  public resume(state: FocusSessionState): FocusEngineUpdate {
    if (state.status !== 'paused') {
      return unchanged(state)
    }

    const now = this.readNow()
    const resumed = {
      ...state,
      status: 'running' as const,
      anchorAtMs: now,
      pausedAtMs: null,
    }
    const emission = emitEvent(resumed, 'session-resumed', now, {
      phase: resumed.phase,
    })

    return update(emission.state, [emission.event])
  }

  public reset(state: FocusSessionState): FocusEngineUpdate {
    if (state.mode === 'deep-focus' && state.status === 'running') {
      const now = this.readNow()
      const emission = emitEvent(state, 'action-rejected', now, {
        action: 'reset',
      })
      return update(emission.state, [emission.event])
    }

    const now = this.readNow()
    const resetState: FocusSessionState = {
      ...state,
      status: 'idle',
      phase: 'focus',
      startedAtMs: null,
      completedAtMs: null,
      cancelledAtMs: null,
      cancellationReason: null,
      anchorAtMs: null,
      pausedAtMs: null,
      phaseElapsedMs: 0,
      focusElapsedMs: 0,
      breakElapsedMs: 0,
      completedFocusCycles: 0,
      transitionCount: 0,
      clockAdjustmentCount: 0,
    }
    const emission = emitEvent(resetState, 'session-reset', now, {
      phase: 'focus',
    })

    return update(emission.state, [emission.event])
  }

  public finish(state: FocusSessionState): FocusEngineUpdate {
    const now = this.readNow()
    const reconciled = this.reconcileAt(state, now)
    let current = reconciled.state
    const events = [...reconciled.events]

    if (current.status === 'idle' || TERMINAL_STATUSES.has(current.status)) {
      return update(current, events)
    }

    current = {
      ...current,
      status: 'completed',
      completedAtMs: now,
      anchorAtMs: null,
      pausedAtMs: null,
    }
    const emission = emitEvent(current, 'session-completed', now, {
      phase: current.phase,
    })
    events.push(emission.event)

    return update(emission.state, events)
  }

  public cancel(
    state: FocusSessionState,
    reason: CancellationReason = 'user',
  ): FocusEngineUpdate {
    const now = this.readNow()
    const reconciled = this.reconcileAt(state, now)
    let current = reconciled.state
    const events = [...reconciled.events]

    if (current.status === 'idle' || TERMINAL_STATUSES.has(current.status)) {
      return update(current, events)
    }

    current = {
      ...current,
      status: 'cancelled',
      cancelledAtMs: now,
      cancellationReason: reason,
      anchorAtMs: null,
      pausedAtMs: null,
    }
    const emission = emitEvent(current, 'session-cancelled', now, {
      phase: current.phase,
      cancellationReason: reason,
    })
    events.push(emission.event)

    return update(emission.state, events)
  }

  public skipBreak(state: FocusSessionState): FocusEngineUpdate {
    const now = this.readNow()
    const reconciled = this.reconcileAt(state, now)
    let current = reconciled.state
    const events = [...reconciled.events]

    if (
      current.mode !== 'pomodoro' ||
      current.phase === 'focus' ||
      TERMINAL_STATUSES.has(current.status)
    ) {
      if (!TERMINAL_STATUSES.has(current.status)) {
        const emission = emitEvent(current, 'action-rejected', now, {
          action: 'skip-break',
        })
        events.push(emission.event)
        current = emission.state
      }
      return update(current, events)
    }

    const previousPhase = current.phase
    current = {
      ...current,
      status: 'running',
      phase: 'focus',
      phaseElapsedMs: 0,
      anchorAtMs: now,
      pausedAtMs: null,
      transitionCount: current.transitionCount + 1,
    }
    const skipped = emitEvent(current, 'phase-skipped', now, {
      phase: previousPhase,
    })
    current = skipped.state
    events.push(skipped.event)

    const changed = emitEvent(current, 'phase-changed', now, {
      previousPhase,
      phase: 'focus',
    })
    events.push(changed.event)

    return update(changed.state, events)
  }

  public reconcile(state: FocusSessionState): FocusEngineUpdate {
    return this.reconcileAt(state, this.readNow())
  }

  public inspect(state: FocusSessionState): FocusEngineInspection {
    const reconciled = this.reconcile(state)

    return {
      ...reconciled,
      snapshot: createTimerSnapshot(reconciled.state),
    }
  }

  private reconcileAt(
    state: FocusSessionState,
    now: number,
  ): FocusEngineUpdate {
    if (state.status !== 'running' || state.anchorAtMs === null) {
      return unchanged(state)
    }

    if (now < state.anchorAtMs) {
      const adjusted = {
        ...state,
        anchorAtMs: now,
        clockAdjustmentCount: state.clockAdjustmentCount + 1,
      }
      const emission = emitEvent(adjusted, 'clock-adjusted', now, {
        phase: adjusted.phase,
      })
      return update(emission.state, [emission.event])
    }

    let current = state
    let cursor = state.anchorAtMs
    let remainingDeltaMs = now - state.anchorAtMs
    const events: FocusTimerEvent[] = []

    if (remainingDeltaMs === 0) {
      return unchanged(state)
    }

    if (current.mode === 'free') {
      current = addElapsed(current, remainingDeltaMs)
      current = { ...current, anchorAtMs: now }
      return update(current, events)
    }

    while (remainingDeltaMs > 0 && current.status === 'running') {
      const phaseDurationMs = getPhaseDurationMs(current)
      const remainingPhaseMs = Math.max(
        0,
        phaseDurationMs - current.phaseElapsedMs,
      )
      const stepMs = Math.min(remainingDeltaMs, remainingPhaseMs)

      current = addElapsed(current, stepMs)
      cursor += stepMs
      remainingDeltaMs -= stepMs

      if (current.phaseElapsedMs < phaseDurationMs) {
        break
      }

      if (current.mode === 'deep-focus') {
        current = {
          ...current,
          status: 'completed',
          completedAtMs: cursor,
          anchorAtMs: null,
          pausedAtMs: null,
        }
        const completed = emitEvent(current, 'session-completed', cursor, {
          phase: 'focus',
        })
        current = completed.state
        events.push(completed.event)
        break
      }

      const completedPhase = current.phase
      const phaseCompleted = emitEvent(current, 'phase-completed', cursor, {
        phase: completedPhase,
      })
      current = phaseCompleted.state
      events.push(phaseCompleted.event)

      const completedFocusCycles =
        completedPhase === 'focus'
          ? current.completedFocusCycles + 1
          : current.completedFocusCycles
      const nextPhase = getNextPomodoroPhase(
        completedPhase,
        completedFocusCycles,
        current.configuration.longBreakEvery,
      )
      const shouldContinue = shouldAutoStartNextPhase(completedPhase, current)

      current = {
        ...current,
        phase: nextPhase,
        phaseElapsedMs: 0,
        completedFocusCycles,
        transitionCount: current.transitionCount + 1,
      }
      const phaseChanged = emitEvent(current, 'phase-changed', cursor, {
        previousPhase: completedPhase,
        phase: nextPhase,
      })
      current = phaseChanged.state
      events.push(phaseChanged.event)

      if (!shouldContinue) {
        current = {
          ...current,
          status: 'paused',
          anchorAtMs: null,
          pausedAtMs: cursor,
        }
        break
      }
    }

    if (current.status === 'running') {
      current = { ...current, anchorAtMs: now }
    }

    return update(current, events)
  }

  private readNow(): number {
    const now = Math.trunc(this.clock.now())
    this.validateTimestamp(now)
    return now
  }

  private validateTimestamp(value: number): void {
    if (!Number.isSafeInteger(value) || value < 0) {
      throw new RangeError(
        'Clock values must be non-negative integer timestamps',
      )
    }
  }
}

export function createTimerSnapshot(
  state: FocusSessionState,
): FocusTimerSnapshot {
  const phaseDurationMs = getSnapshotDurationMs(state)
  const remainingMs =
    phaseDurationMs === null
      ? null
      : Math.max(0, phaseDurationMs - state.phaseElapsedMs)
  const progress =
    phaseDurationMs === null
      ? null
      : Math.min(1, Math.max(0, state.phaseElapsedMs / phaseDurationMs))

  return {
    status: state.status,
    mode: state.mode,
    phase: state.phase,
    phaseElapsedMs: state.phaseElapsedMs,
    phaseDurationMs,
    remainingMs,
    progress,
    focusElapsedMs: state.focusElapsedMs,
    breakElapsedMs: state.breakElapsedMs,
    completedFocusCycles: state.completedFocusCycles,
  }
}

function addElapsed(
  state: FocusSessionState,
  elapsedMs: number,
): FocusSessionState {
  if (elapsedMs <= 0) {
    return state
  }

  return {
    ...state,
    phaseElapsedMs: state.phaseElapsedMs + elapsedMs,
    focusElapsedMs:
      state.phase === 'focus'
        ? state.focusElapsedMs + elapsedMs
        : state.focusElapsedMs,
    breakElapsedMs:
      state.phase === 'focus'
        ? state.breakElapsedMs
        : state.breakElapsedMs + elapsedMs,
  }
}

function getPhaseDurationMs(state: FocusSessionState): number {
  if (state.phase === 'short-break') {
    return state.configuration.shortBreakDurationMs
  }

  if (state.phase === 'long-break') {
    return state.configuration.longBreakDurationMs
  }

  return state.configuration.focusDurationMs
}

function getSnapshotDurationMs(state: FocusSessionState): number | null {
  if (state.mode === 'free') {
    return state.configuration.targetDurationMs
  }

  return getPhaseDurationMs(state)
}

function getNextPomodoroPhase(
  completedPhase: SessionPhase,
  completedFocusCycles: number,
  longBreakEvery: number,
): SessionPhase {
  if (completedPhase !== 'focus') {
    return 'focus'
  }

  return completedFocusCycles % longBreakEvery === 0
    ? 'long-break'
    : 'short-break'
}

function shouldAutoStartNextPhase(
  completedPhase: SessionPhase,
  state: FocusSessionState,
): boolean {
  return completedPhase === 'focus'
    ? state.configuration.autoStartBreaks
    : state.configuration.autoStartFocus
}

function emitEvent(
  state: FocusSessionState,
  type: FocusTimerEventType,
  occurredAtMs: number,
  details: EventDetails = {},
): EventEmission {
  const eventSequence = state.eventSequence + 1

  return {
    state: { ...state, eventSequence },
    event: {
      id: `${state.id}:${eventSequence}:${type}`,
      type,
      occurredAtMs,
      ...details,
    },
  }
}

function unchanged(state: FocusSessionState): FocusEngineUpdate {
  return update(state, [])
}

function update(
  state: FocusSessionState,
  events: readonly FocusTimerEvent[],
): FocusEngineUpdate {
  return { state, events }
}
