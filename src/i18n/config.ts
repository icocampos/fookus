export const supportedLanguages = ['en', 'es', 'pt-BR', 'it', 'de'] as const

export type SupportedLanguage = (typeof supportedLanguages)[number]
export type LanguagePreference = SupportedLanguage | 'system'

export const defaultLanguage: SupportedLanguage = 'en'
export const defaultLanguagePreference: LanguagePreference = 'system'

export const intlLocales: Record<SupportedLanguage, string> = {
  en: 'en-US',
  es: 'es-ES',
  'pt-BR': 'pt-BR',
  it: 'it-IT',
  de: 'de-DE',
}

export const isSupportedLanguage = (
  value: string,
): value is SupportedLanguage =>
  supportedLanguages.includes(value as SupportedLanguage)
