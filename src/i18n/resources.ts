import authDe from './locales/de/auth.json'
import commonDe from './locales/de/common.json'
import errorsDe from './locales/de/errors.json'
import focusDe from './locales/de/focus.json'
import historyDe from './locales/de/history.json'
import navigationDe from './locales/de/navigation.json'
import notificationsDe from './locales/de/notifications.json'
import profileDe from './locales/de/profile.json'
import settingsDe from './locales/de/settings.json'
import statisticsDe from './locales/de/statistics.json'
import authEn from './locales/en/auth.json'
import commonEn from './locales/en/common.json'
import errorsEn from './locales/en/errors.json'
import focusEn from './locales/en/focus.json'
import historyEn from './locales/en/history.json'
import navigationEn from './locales/en/navigation.json'
import notificationsEn from './locales/en/notifications.json'
import profileEn from './locales/en/profile.json'
import settingsEn from './locales/en/settings.json'
import statisticsEn from './locales/en/statistics.json'
import authEs from './locales/es/auth.json'
import commonEs from './locales/es/common.json'
import errorsEs from './locales/es/errors.json'
import focusEs from './locales/es/focus.json'
import historyEs from './locales/es/history.json'
import navigationEs from './locales/es/navigation.json'
import notificationsEs from './locales/es/notifications.json'
import profileEs from './locales/es/profile.json'
import settingsEs from './locales/es/settings.json'
import statisticsEs from './locales/es/statistics.json'
import authIt from './locales/it/auth.json'
import commonIt from './locales/it/common.json'
import errorsIt from './locales/it/errors.json'
import focusIt from './locales/it/focus.json'
import historyIt from './locales/it/history.json'
import navigationIt from './locales/it/navigation.json'
import notificationsIt from './locales/it/notifications.json'
import profileIt from './locales/it/profile.json'
import settingsIt from './locales/it/settings.json'
import statisticsIt from './locales/it/statistics.json'
import authPtBr from './locales/pt-BR/auth.json'
import commonPtBr from './locales/pt-BR/common.json'
import errorsPtBr from './locales/pt-BR/errors.json'
import focusPtBr from './locales/pt-BR/focus.json'
import historyPtBr from './locales/pt-BR/history.json'
import navigationPtBr from './locales/pt-BR/navigation.json'
import notificationsPtBr from './locales/pt-BR/notifications.json'
import profilePtBr from './locales/pt-BR/profile.json'
import settingsPtBr from './locales/pt-BR/settings.json'
import statisticsPtBr from './locales/pt-BR/statistics.json'

const en = {
  auth: authEn,
  common: commonEn,
  navigation: navigationEn,
  focus: focusEn,
  statistics: statisticsEn,
  history: historyEn,
  profile: profileEn,
  settings: settingsEn,
  notifications: notificationsEn,
  errors: errorsEn,
}

export const resources = {
  en,
  es: {
    auth: authEs,
    common: commonEs,
    navigation: navigationEs,
    focus: focusEs,
    statistics: statisticsEs,
    history: historyEs,
    profile: profileEs,
    settings: settingsEs,
    notifications: notificationsEs,
    errors: errorsEs,
  },
  'pt-BR': {
    auth: authPtBr,
    common: commonPtBr,
    navigation: navigationPtBr,
    focus: focusPtBr,
    statistics: statisticsPtBr,
    history: historyPtBr,
    profile: profilePtBr,
    settings: settingsPtBr,
    notifications: notificationsPtBr,
    errors: errorsPtBr,
  },
  it: {
    auth: authIt,
    common: commonIt,
    navigation: navigationIt,
    focus: focusIt,
    statistics: statisticsIt,
    history: historyIt,
    profile: profileIt,
    settings: settingsIt,
    notifications: notificationsIt,
    errors: errorsIt,
  },
  de: {
    auth: authDe,
    common: commonDe,
    navigation: navigationDe,
    focus: focusDe,
    statistics: statisticsDe,
    history: historyDe,
    profile: profileDe,
    settings: settingsDe,
    notifications: notificationsDe,
    errors: errorsDe,
  },
} as const

export const defaultResources = en
export type TranslationNamespace = keyof typeof defaultResources
