import { createInstance } from 'i18next'
import { initReactI18next } from 'react-i18next'

import {
  defaultLanguage,
  type LanguagePreference,
  supportedLanguages,
} from './config'
import { resolveLanguagePreference } from './locale'
import { resources } from './resources'

const i18n = createInstance()

export interface InitializeI18nOptions {
  languagePreference?: LanguagePreference
  deviceLocale?: string | null
}

export const initializeI18n = async ({
  languagePreference = 'system',
  deviceLocale,
}: InitializeI18nOptions = {}): Promise<typeof i18n> => {
  const language = resolveLanguagePreference(languagePreference, deviceLocale)

  if (!i18n.isInitialized) {
    await i18n.use(initReactI18next).init({
      resources,
      lng: language,
      fallbackLng: defaultLanguage,
      supportedLngs: [...supportedLanguages],
      defaultNS: 'common',
      fallbackNS: 'common',
      ns: Object.keys(resources.en),
      interpolation: {
        escapeValue: false,
      },
      returnNull: false,
    })

    return i18n
  }

  await i18n.changeLanguage(language)

  return i18n
}

export const changeLanguagePreference = async (
  preference: LanguagePreference,
  deviceLocale?: string | null,
): Promise<void> => {
  const language = resolveLanguagePreference(preference, deviceLocale)

  await i18n.changeLanguage(language)
}

export { i18n }
export * from './config'
export * from './format'
export * from './locale'
export * from './resources'
