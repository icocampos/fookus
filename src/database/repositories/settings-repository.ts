import type { SettingsRepository, ThemePreference, UserSettings } from './types'
import type { SQLiteDatabase } from 'expo-sqlite'

interface UserSettingsDatabaseRow {
  readonly userId: string
  readonly language: string | null
  readonly followsSystemLanguage: number
  readonly theme: ThemePreference
  readonly notificationsEnabled: number
  readonly keepAwakeEnabled: number
  readonly settingsJson: string
  readonly updatedAt: number
}

const serializeSettings = (settings: unknown): string => {
  const serialized = JSON.stringify(settings)

  if (serialized === undefined) {
    throw new Error('User settings must be JSON serializable')
  }

  return serialized
}

export class SQLiteSettingsRepository implements SettingsRepository {
  public constructor(private readonly database: SQLiteDatabase) {}

  public async get(userId: string): Promise<UserSettings | null> {
    const row = await this.database.getFirstAsync<UserSettingsDatabaseRow>(
      `SELECT
        user_id AS userId,
        language,
        follows_system_language AS followsSystemLanguage,
        theme,
        notifications_enabled AS notificationsEnabled,
        keep_awake_enabled AS keepAwakeEnabled,
        settings_json AS settingsJson,
        updated_at AS updatedAt
      FROM user_settings
      WHERE user_id = ? AND deleted_at IS NULL`,
      userId,
    )

    if (!row) {
      return null
    }

    return {
      userId: row.userId,
      language: row.language,
      followsSystemLanguage: row.followsSystemLanguage === 1,
      theme: row.theme,
      notificationsEnabled: row.notificationsEnabled === 1,
      keepAwakeEnabled: row.keepAwakeEnabled === 1,
      settings: JSON.parse(row.settingsJson) as unknown,
      updatedAt: row.updatedAt,
    }
  }

  public async save(settings: UserSettings): Promise<void> {
    await this.database.runAsync(
      `INSERT INTO user_settings (
        user_id, language, follows_system_language, theme, notifications_enabled,
        keep_awake_enabled, settings_json, created_at, updated_at, version
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      ON CONFLICT(user_id) DO UPDATE SET
        language = excluded.language,
        follows_system_language = excluded.follows_system_language,
        theme = excluded.theme,
        notifications_enabled = excluded.notifications_enabled,
        keep_awake_enabled = excluded.keep_awake_enabled,
        settings_json = excluded.settings_json,
        updated_at = excluded.updated_at,
        version = user_settings.version + 1,
        deleted_at = NULL`,
      settings.userId,
      settings.language,
      settings.followsSystemLanguage ? 1 : 0,
      settings.theme,
      settings.notificationsEnabled ? 1 : 0,
      settings.keepAwakeEnabled ? 1 : 0,
      serializeSettings(settings.settings),
      settings.updatedAt,
      settings.updatedAt,
    )
  }
}
