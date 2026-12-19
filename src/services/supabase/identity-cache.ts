import { secureSessionStorage } from './secure-storage'

const IDENTITY_CACHE_KEY = 'fookus.auth.identity.v1'

export interface AuthIdentity {
  readonly id: string
  readonly email: string | null
  readonly displayName: string | null
}

const isAuthIdentity = (value: unknown): value is AuthIdentity => {
  if (typeof value !== 'object' || value === null) return false

  const candidate = value as Partial<AuthIdentity>
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    (candidate.email === null || typeof candidate.email === 'string') &&
    (candidate.displayName === null ||
      typeof candidate.displayName === 'string')
  )
}

export const readCachedIdentity = async (): Promise<AuthIdentity | null> => {
  const serialized = await secureSessionStorage.getItem(IDENTITY_CACHE_KEY)
  if (!serialized) return null

  try {
    const parsed: unknown = JSON.parse(serialized)
    return isAuthIdentity(parsed) ? parsed : null
  } catch {
    return null
  }
}

export const writeCachedIdentity = async (
  identity: AuthIdentity,
): Promise<void> => {
  await secureSessionStorage.setItem(
    IDENTITY_CACHE_KEY,
    JSON.stringify(identity),
  )
}

export const clearCachedIdentity = async (): Promise<void> => {
  await secureSessionStorage.removeItem(IDENTITY_CACHE_KEY)
}
