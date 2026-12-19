import { supabase } from './client'

export interface RemoteProfile {
  readonly userId: string
  readonly displayName: string | null
  readonly avatarUrl: string | null
}

interface RemoteProfileRow {
  readonly user_id: string
  readonly display_name: string | null
  readonly avatar_url: string | null
}

const requireClient = () => {
  if (!supabase) throw new Error('Supabase is not configured for this build.')
  return supabase
}

const fromRow = (row: RemoteProfileRow): RemoteProfile => ({
  userId: row.user_id,
  displayName: row.display_name,
  avatarUrl: row.avatar_url,
})

export const getRemoteProfile = async (
  userId: string,
): Promise<RemoteProfile> => {
  const { data, error } = await requireClient()
    .from('profiles')
    .select('user_id, display_name, avatar_url')
    .eq('user_id', userId)
    .single<RemoteProfileRow>()

  if (error) throw error
  const profile = fromRow(data)

  const { error: metadataError } = await requireClient().auth.updateUser({
    data: { full_name: profile.displayName },
  })
  if (metadataError) throw metadataError

  return profile
}

export const updateRemoteProfile = async (
  userId: string,
  displayName: string,
): Promise<RemoteProfile> => {
  const normalizedName = displayName.trim()
  const { data, error } = await requireClient()
    .from('profiles')
    .upsert(
      {
        user_id: userId,
        display_name: normalizedName || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' },
    )
    .select('user_id, display_name, avatar_url')
    .single<RemoteProfileRow>()

  if (error) throw error
  return fromRow(data)
}
