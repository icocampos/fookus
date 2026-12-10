import { create } from 'zustand'

import {
  FocusEngine,
  createTimerSnapshot,
  isFocusSessionState,
  type FocusMode,
  type FocusSessionState,
  type FocusTimerSnapshot,
} from '@/core/timer'
import { createDatabaseId } from '@/database/ids'
import { type FinalizedSessionInput } from '@/database/repositories'
import { getRepositories } from '@/database/runtime'
import { appBlockerService } from '@/features/app-blocker/services/app-blocker'
import { queryClient } from '@/providers/query-client'
import { getActiveProfileId } from '@/services/supabase/active-identity'

const focusEngine = new FocusEngine({ now: () => Date.now() })

export interface CompletedSessionSummary {
  readonly id: string
  readonly mode: FocusMode
  readonly focusDurationMs: number
  readonly breakDurationMs: number
  readonly completedCycles: number
}

interface FocusSessionStore {
  readonly session: FocusSessionState | null
  readonly snapshot: FocusTimerSnapshot | null
  readonly completedSession: CompletedSessionSummary | null
  readonly isRecovering: boolean
  readonly error: string | null
  readonly recover: () => Promise<void>
  readonly startSession: (
    mode: FocusMode,
    focusDurationMs?: number,
  ) => Promise<void>
  readonly startCurrent: () => Promise<void>
  readonly pause: () => Promise<void>
  readonly resume: () => Promise<void>
  readonly reset: () => Promise<void>
  readonly finish: () => Promise<void>
  readonly endEarly: () => Promise<void>
  readonly emergencyExit: () => Promise<void>
  readonly skipBreak: () => Promise<void>
  readonly reconcile: () => Promise<void>
  readonly dismissCompletedSession: () => void
  readonly clearError: () => void
}

const toActiveSnapshot = (session: FocusSessionState) => ({
  id: session.id,
  userId: getActiveProfileId(),
  mode: session.mode,
  status: session.status as 'running' | 'paused',
  phase: session.phase,
  startedAt: session.startedAtMs ?? session.createdAtMs,
  updatedAt: Date.now(),
  expiresAt:
    session.mode === 'free' || session.configuration.targetDurationMs === null
      ? null
      : Date.now() + (createTimerSnapshot(session).remainingMs ?? 0),
  state: session,
})

const persistActiveSession = async (
  session: FocusSessionState,
): Promise<void> => {
  const repositories = getRepositories()

  if (session.status === 'running' || session.status === 'paused') {
    await repositories.activeSessions.save(toActiveSnapshot(session))
    return
  }

  await repositories.activeSessions.clear(getActiveProfileId(), session.id)
}

const toFinalizedSession = (
  session: FocusSessionState,
): FinalizedSessionInput => {
  const endedAt = session.completedAtMs ?? session.cancelledAtMs ?? Date.now()
  const startedAt = session.startedAtMs ?? session.createdAtMs

  return {
    id: session.id,
    userId: getActiveProfileId(),
    mode: session.mode,
    status: session.status === 'cancelled' ? 'cancelled' : 'completed',
    startedAt,
    endedAt,
    completedAt: session.completedAtMs,
    cancelledAt: session.cancelledAtMs,
    focusDurationMs: session.focusElapsedMs,
    breakDurationMs: session.breakElapsedMs,
    pausedDurationMs: 0,
    targetDurationMs: session.configuration.targetDurationMs,
    completedCycles: session.completedFocusCycles,
    intervals:
      session.focusElapsedMs > 0
        ? [
            {
              id: createDatabaseId(),
              kind: 'focus',
              startedAt,
              endedAt,
              durationMs: session.focusElapsedMs,
              sequence: 0,
            },
          ]
        : [],
  }
}

const finalizeSession = async (
  session: FocusSessionState,
): Promise<CompletedSessionSummary> => {
  await getRepositories().sessions.saveFinalized(toFinalizedSession(session))
  await queryClient.invalidateQueries({ queryKey: ['sessions'] })

  return {
    id: session.id,
    mode: session.mode,
    focusDurationMs: session.focusElapsedMs,
    breakDurationMs: session.breakElapsedMs,
    completedCycles: session.completedFocusCycles,
  }
}

const snapshotOf = (session: FocusSessionState | null) =>
  session ? createTimerSnapshot(session) : null

const stopRestrictionsSafely = async (): Promise<void> => {
  try {
    await appBlockerService.stopRestrictions()
  } catch {
    // Session completion must never be blocked by native cleanup failure.
  }
}

const startRestrictionsSafely = async (): Promise<void> => {
  try {
    await appBlockerService.startRestrictions()
  } catch {
    // A session must remain usable when native restrictions are unavailable.
  }
}

export const useFocusSessionStore = create<FocusSessionStore>((set, get) => {
  const applySession = async (
    nextSession: FocusSessionState,
    persistSession = true,
  ): Promise<void> => {
    if (
      nextSession.status === 'completed' ||
      nextSession.status === 'cancelled'
    ) {
      await stopRestrictionsSafely()
      const completedSession = await finalizeSession(nextSession)
      set({
        session: null,
        snapshot: null,
        completedSession,
        error: null,
      })
      return
    }

    if (persistSession) {
      await persistActiveSession(nextSession)
    }

    set({
      session: nextSession,
      snapshot: snapshotOf(nextSession),
      error: null,
    })
  }

  const runAction = async (
    action: (session: FocusSessionState) => FocusSessionState,
  ): Promise<void> => {
    const session = get().session

    if (!session) {
      return
    }

    try {
      await applySession(action(session))
    } catch (error) {
      set({ error: error instanceof Error ? error.message : String(error) })
    }
  }

  return {
    session: null,
    snapshot: null,
    completedSession: null,
    isRecovering: true,
    error: null,
    recover: async () => {
      set({ isRecovering: true, error: null })

      try {
        const active =
          await getRepositories().activeSessions.getForUser(
            getActiveProfileId(),
          )

        if (!active || !isFocusSessionState(active.state)) {
          await stopRestrictionsSafely()
          if (active) {
            await getRepositories().activeSessions.clear(
              getActiveProfileId(),
              active.id,
            )
          }
          set({ session: null, snapshot: null, isRecovering: false })
          return
        }

        const reconciled = focusEngine.reconcile(active.state)
        if (
          reconciled.state.mode === 'deep-focus' &&
          reconciled.state.status === 'running'
        ) {
          await startRestrictionsSafely()
        }
        await applySession(reconciled.state, reconciled.events.length > 0)
        set({ isRecovering: false })
      } catch (error) {
        set({
          isRecovering: false,
          error: error instanceof Error ? error.message : String(error),
        })
      }
    },
    startSession: async (mode, focusDurationMs) => {
      const configuration =
        focusDurationMs === undefined
          ? undefined
          : {
              focusDurationMs,
              targetDurationMs: mode === 'free' ? focusDurationMs : null,
            }
      const created = focusEngine.createSession({
        id: createDatabaseId(),
        mode,
        ...(configuration ? { configuration } : {}),
      })
      if (mode === 'deep-focus') {
        await startRestrictionsSafely()
      }
      await applySession(focusEngine.start(created).state)
    },
    startCurrent: () =>
      runAction((session) => focusEngine.start(session).state),
    pause: () => runAction((session) => focusEngine.pause(session).state),
    resume: () => runAction((session) => focusEngine.resume(session).state),
    reset: () => runAction((session) => focusEngine.reset(session).state),
    finish: () => runAction((session) => focusEngine.finish(session).state),
    endEarly: () =>
      runAction(
        (session) => focusEngine.cancel(session, 'early-termination').state,
      ),
    emergencyExit: () =>
      runAction((session) => focusEngine.cancel(session, 'emergency').state),
    skipBreak: () =>
      runAction((session) => focusEngine.skipBreak(session).state),
    reconcile: async () => {
      const session = get().session

      if (!session || session.status !== 'running') {
        return
      }

      const reconciled = focusEngine.reconcile(session)
      await applySession(reconciled.state, reconciled.events.length > 0)
    },
    dismissCompletedSession: () => set({ completedSession: null }),
    clearError: () => set({ error: null }),
  }
})
