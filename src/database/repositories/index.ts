import { getSQLiteDatabase } from '../client'

import { SQLiteActiveSessionRepository } from './active-session-repository'
import { SQLiteLocalProfileRepository } from './local-profile-repository'
import { SQLiteSessionRepository } from './session-repository'
import { SQLiteSettingsRepository } from './settings-repository'

export const createRepositories = () => {
  const database = getSQLiteDatabase()

  return {
    activeSessions: new SQLiteActiveSessionRepository(database),
    localProfiles: new SQLiteLocalProfileRepository(database),
    sessions: new SQLiteSessionRepository(database),
    settings: new SQLiteSettingsRepository(database),
  }
}

export { SQLiteActiveSessionRepository } from './active-session-repository'
export { SQLiteLocalProfileRepository } from './local-profile-repository'
export { DEFAULT_LOCAL_PROFILE_ID } from './local-profile-repository'
export { SQLiteSessionRepository } from './session-repository'
export { SQLiteSettingsRepository } from './settings-repository'
export type * from './types'
