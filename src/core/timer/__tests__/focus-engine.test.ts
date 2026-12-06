import { FocusEngine, parseFocusSession, serializeFocusSession } from '..'

import type { Clock, FocusSessionState } from '..'

class FakeClock implements Clock {
  public constructor(private currentTimeMs = 0) {}

  public now(): number {
    return this.currentTimeMs
  }

  public set(timeMs: number): void {
    this.currentTimeMs = timeMs
  }

  public advance(durationMs: number): void {
    this.currentTimeMs += durationMs
  }
}

describe('FocusEngine', () => {
  it('uses timestamps and pauses at the next Pomodoro phase by default', () => {
    const clock = new FakeClock(1_000)
    const engine = new FocusEngine(clock)
    let state = engine.createSession({
      id: 'pomodoro-1',
      mode: 'pomodoro',
    })

    state = engine.start(state).state
    clock.advance(10_000)
    state = engine.reconcile(state).state

    expect(state.focusElapsedMs).toBe(10_000)
    expect(state.phase).toBe('focus')

    clock.set(1_000 + 25 * 60_000)
    const update = engine.reconcile(state)

    expect(update.state.status).toBe('paused')
    expect(update.state.phase).toBe('short-break')
    expect(update.state.completedFocusCycles).toBe(1)
    expect(update.state.focusElapsedMs).toBe(25 * 60_000)
    expect(update.events.map((event) => event.type)).toEqual([
      'phase-completed',
      'phase-changed',
    ])
  })

  it('excludes paused time after resuming', () => {
    const clock = new FakeClock(10_000)
    const engine = new FocusEngine(clock)
    let state = engine.createSession({
      id: 'pause-resume',
      mode: 'free',
    })

    state = engine.start(state).state
    clock.advance(5_000)
    state = engine.pause(state).state
    clock.advance(60_000)
    state = engine.resume(state).state
    clock.advance(7_000)
    state = engine.reconcile(state).state

    expect(state.focusElapsedMs).toBe(12_000)
    expect(state.phaseElapsedMs).toBe(12_000)
  })

  it('crosses multiple automatic Pomodoro phases after backgrounding', () => {
    const clock = new FakeClock(0)
    const engine = new FocusEngine(clock)
    let state = engine.createSession({
      id: 'automatic-pomodoro',
      mode: 'pomodoro',
      configuration: {
        focusDurationMs: 1_000,
        shortBreakDurationMs: 500,
        longBreakDurationMs: 1_000,
        longBreakEvery: 2,
        autoStartBreaks: true,
        autoStartFocus: true,
      },
    })

    state = engine.start(state).state
    clock.advance(4_000)
    const update = engine.reconcile(state)

    expect(update.state.status).toBe('running')
    expect(update.state.phase).toBe('focus')
    expect(update.state.phaseElapsedMs).toBe(500)
    expect(update.state.completedFocusCycles).toBe(2)
    expect(update.state.focusElapsedMs).toBe(2_500)
    expect(update.state.breakElapsedMs).toBe(1_500)
    expect(update.state.transitionCount).toBe(4)
  })

  it('counts a free focus session upward and finishes only once', () => {
    const clock = new FakeClock(100)
    const engine = new FocusEngine(clock)
    let state = engine.createSession({
      id: 'free-focus',
      mode: 'free',
      configuration: { targetDurationMs: 10_000 },
    })

    state = engine.start(state).state
    clock.advance(15_000)
    const firstFinish = engine.finish(state)
    const duplicateFinish = engine.finish(firstFinish.state)

    expect(firstFinish.state.status).toBe('completed')
    expect(firstFinish.state.focusElapsedMs).toBe(15_000)
    expect(firstFinish.events.at(-1)?.type).toBe('session-completed')
    expect(duplicateFinish.state).toBe(firstFinish.state)
    expect(duplicateFinish.events).toHaveLength(0)
  })

  it('rejects ordinary Deep Focus pauses and completes at its deadline', () => {
    const clock = new FakeClock(5_000)
    const engine = new FocusEngine(clock)
    let state = engine.createSession({
      id: 'deep-focus',
      mode: 'deep-focus',
      configuration: { focusDurationMs: 30_000 },
    })

    state = engine.start(state).state
    clock.advance(10_000)
    const pauseAttempt = engine.pause(state)

    expect(pauseAttempt.state.status).toBe('running')
    expect(pauseAttempt.events.at(-1)).toMatchObject({
      type: 'action-rejected',
      action: 'pause',
    })

    clock.advance(25_000)
    const completion = engine.reconcile(pauseAttempt.state)
    const duplicateReconciliation = engine.reconcile(completion.state)

    expect(completion.state.status).toBe('completed')
    expect(completion.state.completedAtMs).toBe(35_000)
    expect(completion.state.focusElapsedMs).toBe(30_000)
    expect(completion.events).toHaveLength(1)
    expect(duplicateReconciliation.events).toHaveLength(0)
  })

  it('handles a backwards clock change without subtracting elapsed time', () => {
    const clock = new FakeClock(50_000)
    const engine = new FocusEngine(clock)
    let state = engine.createSession({ id: 'clock-change', mode: 'free' })

    state = engine.start(state).state
    clock.advance(5_000)
    state = engine.reconcile(state).state
    clock.set(30_000)
    const adjusted = engine.reconcile(state)

    expect(adjusted.state.focusElapsedMs).toBe(5_000)
    expect(adjusted.state.anchorAtMs).toBe(30_000)
    expect(adjusted.state.clockAdjustmentCount).toBe(1)
    expect(adjusted.events[0]?.type).toBe('clock-adjusted')
  })

  it('serializes valid recovery state and rejects malformed state', () => {
    const clock = new FakeClock(1_000)
    const engine = new FocusEngine(clock)
    let state: FocusSessionState = engine.createSession({
      id: 'recoverable',
      mode: 'pomodoro',
    })

    state = engine.start(state).state
    clock.advance(2_000)
    state = engine.reconcile(state).state

    expect(parseFocusSession(serializeFocusSession(state))).toEqual(state)
    expect(parseFocusSession('{"status":"running"}')).toBeNull()
    expect(parseFocusSession('not-json')).toBeNull()
  })

  it('supports an explicit emergency exit from Deep Focus', () => {
    const clock = new FakeClock(0)
    const engine = new FocusEngine(clock)
    let state = engine.createSession({
      id: 'emergency-exit',
      mode: 'deep-focus',
    })

    state = engine.start(state).state
    clock.advance(2_000)
    const cancelled = engine.cancel(state, 'emergency')

    expect(cancelled.state.status).toBe('cancelled')
    expect(cancelled.state.cancellationReason).toBe('emergency')
    expect(cancelled.state.focusElapsedMs).toBe(2_000)
  })
})
