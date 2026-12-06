import { intlLocales, type SupportedLanguage } from './config'

type DateInput = Date | number | string

const toDate = (value: DateInput): Date =>
  value instanceof Date ? value : new Date(value)

export const formatDate = (
  value: DateInput,
  language: SupportedLanguage,
  options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  },
): string =>
  new Intl.DateTimeFormat(intlLocales[language], options).format(toDate(value))

export const formatTime = (
  value: DateInput,
  language: SupportedLanguage,
): string =>
  new Intl.DateTimeFormat(intlLocales[language], {
    hour: 'numeric',
    minute: '2-digit',
  }).format(toDate(value))

export const formatNumber = (
  value: number,
  language: SupportedLanguage,
  options?: Intl.NumberFormatOptions,
): string => new Intl.NumberFormat(intlLocales[language], options).format(value)

export const formatPercent = (
  value: number,
  language: SupportedLanguage,
): string =>
  formatNumber(value, language, {
    style: 'percent',
    maximumFractionDigits: 0,
  })

export const formatCalendarDay = (
  value: DateInput,
  language: SupportedLanguage,
): string =>
  formatDate(value, language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
