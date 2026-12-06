import { getLocales } from 'expo-localization'

import { i18n, initializeI18n } from '../index'
import {
  getDeviceLanguage,
  mapLocaleToSupportedLanguage,
  resolveLanguagePreference,
} from '../locale'

jest.mock('expo-localization', () => ({
  getLocales: jest.fn(),
}))

const mockedGetLocales = jest.mocked(getLocales)

describe('locale resolution', () => {
  it.each([
    ['en-US', 'en'],
    ['en_GB', 'en'],
    ['es-ES', 'es'],
    ['es-MX', 'es'],
    ['pt-BR', 'pt-BR'],
    ['pt_PT', 'pt-BR'],
    ['it-CH', 'it'],
    ['de-AT', 'de'],
    ['fr-CA', 'en'],
    ['', 'en'],
    [null, 'en'],
    [undefined, 'en'],
  ] as const)('maps %s to %s', (locale, expected) => {
    expect(mapLocaleToSupportedLanguage(locale)).toBe(expected)
  })

  it('uses the current device locale for the system preference', () => {
    mockedGetLocales.mockReturnValue([
      {
        languageTag: 'de-CH',
        languageCode: 'de',
        languageScriptCode: 'Latn',
        languageRegionCode: 'CH',
        regionCode: 'CH',
        currencyCode: 'CHF',
        currencySymbol: 'CHF',
        languageCurrencyCode: 'CHF',
        languageCurrencySymbol: 'CHF',
        decimalSeparator: '.',
        digitGroupingSeparator: '’',
        textDirection: 'ltr',
        measurementSystem: 'metric',
        temperatureUnit: 'celsius',
      },
    ])

    expect(getDeviceLanguage()).toBe('de')
    expect(resolveLanguagePreference('system')).toBe('de')
  })

  it('falls back to English for an unsupported system locale', () => {
    expect(resolveLanguagePreference('system', 'ja-JP')).toBe('en')
  })

  it('keeps a manual language preference independent of the device locale', () => {
    expect(resolveLanguagePreference('it', 'es-MX')).toBe('it')
  })
})

describe('localized interpolation', () => {
  it('interpolates values without exposing raw placeholders', async () => {
    await initializeI18n({ languagePreference: 'pt-BR' })

    const translated = i18n.t('completion.message', {
      ns: 'focus',
      minutes: 25,
    })

    expect(translated).toContain('25')
    expect(translated).not.toContain('{{minutes}}')
  })

  it('uses locale-aware plural forms', async () => {
    await initializeI18n({ languagePreference: 'en' })

    expect(i18n.t('units.minute', { count: 1 })).toBe('1 minute')
    expect(i18n.t('units.minute', { count: 3 })).toBe('3 minutes')
  })
})
