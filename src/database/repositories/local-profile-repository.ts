import type { LocalProfile } from './types'
import type { SQLiteDatabase } from 'expo-sqlite'

export { GUEST_PROFILE_ID as DEFAULT_LOCAL_PROFILE_ID } from '@/services/supabase/active-identity'

interface LocalProfileDatabaseRow {
  readonly id: string
  readonly authUserId: string | null
  readonly displayName: string | null
  readonly createdAt: number
  readonly updatedAt: number
}

export class SQLiteLocalProfileRepository {
  public constructor(private readonly database: SQLiteDatabase) {}

  public ensure(
    profileId: string,
    options: {
      readonly authUserId?: string | null
      readonly displayName?: string | null
    } = {},
  ): Promise<LocalProfile> {
    const now = Date.now()

    this.database.withTransactionSync(() => {
      this.database.runSync(
        `INSERT OR IGNORE INTO local_profiles (
          id, auth_user_id, display_name, created_at, updated_at, version
        ) VALUES (?, ?, ?, ?, ?, 1)`,
        profileId,
        options.authUserId ?? null,
        options.displayName ?? null,
        now,
        now,
      )
      this.database.runSync(
        `INSERT OR IGNORE INTO user_settings (
          user_id, created_at, updated_at, version
        ) VALUES (?, ?, ?, 1)`,
        profileId,
        now,
        now,
      )
      if (
        options.authUserId !== undefined ||
        options.displayName !== undefined
      ) {
        this.database.runSync(
          `UPDATE local_profiles SET
            auth_user_id = COALESCE(?, auth_user_id),
            display_name = COALESCE(?, display_name),
            updated_at = ?,
            version = version + 1
          WHERE id = ?`,
          options.authUserId ?? null,
          options.displayName ?? null,
          now,
          profileId,
        )
      }
    })

    return this.getRequired(profileId)
  }

  public async get(profileId: string): Promise<LocalProfile | null> {
    return (
      (await this.database.getFirstAsync<LocalProfileDatabaseRow>(
        `SELECT
          id,
          auth_user_id AS authUserId,
          display_name AS displayName,
          created_at AS createdAt,
          updated_at AS updatedAt
        FROM local_profiles
        WHERE id = ? AND deleted_at IS NULL`,
        profileId,
      )) ?? null
    )
  }

  private async getRequired(profileId: string): Promise<LocalProfile> {
    const profile = await this.get(profileId)

    if (!profile) {
      throw new Error(`Local profile could not be created: ${profileId}`)
    }

    return profile
  }
}
