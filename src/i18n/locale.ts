import { getLocales } from 'expo-localization'

import {
  defaultLanguage,
  type LanguagePreference,
  type SupportedLanguage,
} from './config'

export const mapLocaleToSupportedLanguage = (
  locale: string | null | undefined,
): SupportedLanguage => {
  if (!locale) {
    return defaultLanguage
  }

  const normalized = locale.trim().replaceAll('_', '-').toLowerCase()
  const languageCode = normalized.split('-')[0]

  switch (languageCode) {
    case 'en':
      return 'en'
    case 'es':
      return 'es'
    case 'pt':
      return 'pt-BR'
    case 'it':
      return 'it'
    case 'de':
      return 'de'
    default:
      return defaultLanguage
  }
}

export const getDeviceLanguage = (): SupportedLanguage => {
  const [primaryLocale] = getLocales()

  return mapLocaleToSupportedLanguage(primaryLocale?.languageTag)
}

export const resolveLanguagePreference = (
  preference: LanguagePreference,
  deviceLocale?: string | null,
): SupportedLanguage => {
  if (preference !== 'system') {
    return preference
  }

  return deviceLocale === undefined
    ? getDeviceLanguage()
    : mapLocaleToSupportedLanguage(deviceLocale)
}
