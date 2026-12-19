import Storage from 'expo-sqlite/kv-store'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { isSupportedLanguage, type LanguagePreference } from '@/i18n'

import type { UserSettings } from '@/database/repositories'

export type ThemePreference = 'system' | 'light' | 'dark'

interface PreferencesState {
  readonly languagePreference: LanguagePreference
  readonly themePreference: ThemePreference
  readonly notificationsEnabled: boolean
  readonly keepAwakeEnabled: boolean
  readonly setLanguagePreference: (preference: LanguagePreference) => void
  readonly setThemePreference: (preference: ThemePreference) => void
  readonly setNotificationsEnabled: (enabled: boolean) => void
  readonly setKeepAwakeEnabled: (enabled: boolean) => void
  readonly replaceFromProfile: (settings: UserSettings) => void
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      languagePreference: 'system',
      themePreference: 'system',
      notificationsEnabled: true,
      keepAwakeEnabled: false,
      setLanguagePreference: (languagePreference) =>
        set({ languagePreference }),
      setThemePreference: (themePreference) => set({ themePreference }),
      setNotificationsEnabled: (notificationsEnabled) =>
        set({ notificationsEnabled }),
      setKeepAwakeEnabled: (keepAwakeEnabled) => set({ keepAwakeEnabled }),
      replaceFromProfile: (settings) =>
        set({
          languagePreference:
            settings.followsSystemLanguage || !settings.language
              ? 'system'
              : isSupportedLanguage(settings.language)
                ? settings.language
                : 'system',
          themePreference: settings.theme,
          notificationsEnabled: settings.notificationsEnabled,
          keepAwakeEnabled: settings.keepAwakeEnabled,
        }),
    }),
    {
      name: 'fookus.preferences.v1',
      storage: createJSONStorage(() => Storage),
      partialize: ({
        keepAwakeEnabled,
        languagePreference,
        notificationsEnabled,
        themePreference,
      }) => ({
        keepAwakeEnabled,
        languagePreference,
        notificationsEnabled,
        themePreference,
      }),
      version: 1,
    },
  ),
)

export const waitForPreferencesHydration = async (): Promise<void> => {
  if (usePreferencesStore.persist.hasHydrated()) {
    return
  }

  await new Promise<void>((resolve) => {
    const unsubscribe = usePreferencesStore.persist.onFinishHydration(() => {
      unsubscribe()
      resolve()
    })
  })
}
