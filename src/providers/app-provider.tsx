import { QueryClientProvider } from '@tanstack/react-query'
import { useCallback, useEffect, useState, type PropsWithChildren } from 'react'
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'

import { localNotificationService } from '@/core/notifications/local-notification-service'
import { initializeDatabase } from '@/database/client'
import { getRepositories } from '@/database/runtime'
import { initializeI18n, i18n } from '@/i18n'
import {
  getActiveProfileId,
  GUEST_PROFILE_ID,
} from '@/services/supabase/active-identity'
import { useAuthStore } from '@/stores/auth-store'
import { useFocusSessionStore } from '@/stores/focus-session-store'
import {
  usePreferencesStore,
  waitForPreferencesHydration,
} from '@/stores/preferences-store'
import { ThemeProvider } from '@/theme'

import { FocusRuntimeProvider } from './focus-runtime-provider'
import { queryClient } from './query-client'

const PREFERENCES_HYDRATION_TIMEOUT_MS = 1_500

const waitForOptionalPreferences = async (): Promise<void> => {
  await Promise.race([
    waitForPreferencesHydration(),
    new Promise<void>((resolve) => {
      setTimeout(resolve, PREFERENCES_HYDRATION_TIMEOUT_MS)
    }),
  ])
}

const describeError = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

export const AppProvider = ({ children }: PropsWithChildren) => {
  const [isReady, setIsReady] = useState(false)
  const [bootstrapError, setBootstrapError] = useState<Error | null>(null)
  const languagePreference = usePreferencesStore(
    (state) => state.languagePreference,
  )
  const themePreference = usePreferencesStore((state) => state.themePreference)
  const notificationsEnabled = usePreferencesStore(
    (state) => state.notificationsEnabled,
  )
  const keepAwakeEnabled = usePreferencesStore(
    (state) => state.keepAwakeEnabled,
  )

  const bootstrap = useCallback(async () => {
    setBootstrapError(null)
    setIsReady(false)

    try {
      await initializeI18n({ languagePreference: 'system' })

      try {
        await waitForOptionalPreferences()
      } catch (error) {
        console.warn('[Fookus bootstrap] Preferences unavailable', error)
      }

      await initializeI18n({
        languagePreference: usePreferencesStore.getState().languagePreference,
      })

      try {
        await initializeDatabase()
        await getRepositories().localProfiles.ensure(GUEST_PROFILE_ID)
      } catch (error) {
        throw new Error(`SQLite initialization failed: ${describeError(error)}`)
      }

      try {
        await useAuthStore.getState().initialize()
      } catch (error) {
        console.warn('[Fookus bootstrap] Authentication unavailable', error)
      }

      try {
        await useFocusSessionStore.getState().recover()
      } catch (error) {
        console.warn('[Fookus bootstrap] Session recovery skipped', error)
      }

      try {
        await localNotificationService.initialize()
      } catch (error) {
        console.warn('[Fookus bootstrap] Notifications unavailable', error)
      }

      setIsReady(true)
    } catch (error) {
      console.error('[Fookus bootstrap] Fatal initialization error', error)
      setBootstrapError(
        error instanceof Error ? error : new Error(String(error)),
      )
    }
  }, [])

  useEffect(() => {
    // Bootstrap intentionally owns the loading state for the app shell.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void bootstrap()
  }, [bootstrap])

  useEffect(() => {
    if (!isReady) {
      return
    }

    void initializeI18n({ languagePreference })
  }, [isReady, languagePreference])

  useEffect(() => {
    if (!isReady) {
      return
    }

    void getRepositories()
      .settings.save({
        userId: getActiveProfileId(),
        language: languagePreference === 'system' ? null : languagePreference,
        followsSystemLanguage: languagePreference === 'system',
        theme: themePreference,
        notificationsEnabled,
        keepAwakeEnabled,
        settings: {},
        updatedAt: Date.now(),
      })
      .catch((error: unknown) => {
        console.warn('[Fookus settings] SQLite persistence failed', error)
      })
  }, [
    isReady,
    keepAwakeEnabled,
    languagePreference,
    notificationsEnabled,
    themePreference,
  ])

  if (bootstrapError) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          {i18n.t('database', { ns: 'errors' })}
        </Text>
        {__DEV__ ? (
          <Text selectable style={styles.debugText}>
            {bootstrapError.message}
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={() => void bootstrap()}
          style={styles.retryButton}
        >
          <Text style={styles.retryText}>
            {i18n.t('actions.retry', { ns: 'common' })}
          </Text>
        </Pressable>
      </View>
    )
  }

  if (!isReady) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#047857" size="large" />
      </View>
    )
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider preference={themePreference}>
        <FocusRuntimeProvider>{children}</FocusRuntimeProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

const styles = StyleSheet.create({
  centered: {
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    flex: 1,
    gap: 16,
    justifyContent: 'center',
    padding: 24,
  },
  errorText: {
    color: '#0F172A',
    fontSize: 16,
    textAlign: 'center',
  },
  debugText: {
    color: '#475569',
    fontFamily: 'monospace',
    fontSize: 12,
    lineHeight: 18,
    maxWidth: 520,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#047857',
    borderRadius: 14,
    minHeight: 48,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
})
