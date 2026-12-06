import { useEffect, useRef, type PropsWithChildren } from 'react'
import { AppState, type AppStateStatus } from 'react-native'

import { localNotificationService } from '@/core/notifications/local-notification-service'
import { changeLanguagePreference, i18n } from '@/i18n'
import { useFocusSessionStore } from '@/stores/focus-session-store'
import { usePreferencesStore } from '@/stores/preferences-store'

const getNotificationContent = () => {
  const { session } = useFocusSessionStore.getState()

  if (!session) {
    return null
  }

  const minutes = Math.max(
    1,
    Math.round(session.configuration.focusDurationMs / 60_000),
  )

  if (session.phase === 'short-break') {
    return {
      title: i18n.t('shortBreakCompleteTitle', { ns: 'notifications' }),
      body: i18n.t('shortBreakCompleteBody', { ns: 'notifications' }),
    }
  }

  if (session.phase === 'long-break') {
    return {
      title: i18n.t('longBreakCompleteTitle', { ns: 'notifications' }),
      body: i18n.t('longBreakCompleteBody', { ns: 'notifications' }),
    }
  }

  if (session.mode === 'free') {
    return {
      title: i18n.t('freeTargetReachedTitle', { ns: 'notifications' }),
      body: i18n.t('freeTargetReachedBody', {
        ns: 'notifications',
        minutes,
      }),
    }
  }

  return {
    title: i18n.t('focusCompleteTitle', { ns: 'notifications' }),
    body: i18n.t('focusCompleteBody', {
      ns: 'notifications',
      minutes,
    }),
  }
}

export const FocusRuntimeProvider = ({ children }: PropsWithChildren) => {
  const sessionId = useFocusSessionStore((state) => state.session?.id ?? null)
  const sessionStatus = useFocusSessionStore(
    (state) => state.session?.status ?? null,
  )
  const sessionPhase = useFocusSessionStore(
    (state) => state.session?.phase ?? null,
  )
  const transitionCount = useFocusSessionStore(
    (state) => state.session?.transitionCount ?? 0,
  )
  const reconcile = useFocusSessionStore((state) => state.reconcile)
  const notificationsEnabled = usePreferencesStore(
    (state) => state.notificationsEnabled,
  )
  const languagePreference = usePreferencesStore(
    (state) => state.languagePreference,
  )
  const previousSessionId = useRef<string | null>(null)

  useEffect(() => {
    if (sessionStatus !== 'running') {
      return
    }

    const interval = setInterval(() => {
      void reconcile()
    }, 1_000)

    return () => clearInterval(interval)
  }, [reconcile, sessionStatus])

  useEffect(() => {
    const handleAppState = (nextState: AppStateStatus) => {
      if (nextState !== 'active') {
        return
      }

      void reconcile()

      if (languagePreference === 'system') {
        void changeLanguagePreference('system')
      }
    }

    const subscription = AppState.addEventListener('change', handleAppState)

    return () => subscription.remove()
  }, [languagePreference, reconcile])

  useEffect(() => {
    const previousId = previousSessionId.current

    if (previousId && previousId !== sessionId) {
      void localNotificationService.cancelForSession(previousId)
    }

    previousSessionId.current = sessionId

    if (!sessionId) {
      return
    }

    const { session, snapshot } = useFocusSessionStore.getState()

    if (
      !notificationsEnabled ||
      session?.status !== 'running' ||
      snapshot?.remainingMs === null ||
      snapshot?.remainingMs === undefined
    ) {
      void localNotificationService.cancelForSession(sessionId)
      return
    }

    const content = getNotificationContent()

    if (!content) {
      return
    }

    void localNotificationService.scheduleSessionEnd(
      sessionId,
      Date.now() + snapshot.remainingMs,
      content,
    )
  }, [
    notificationsEnabled,
    sessionId,
    sessionPhase,
    sessionStatus,
    transitionCount,
  ])

  return children
}
