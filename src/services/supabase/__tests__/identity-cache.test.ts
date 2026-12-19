import {
  clearCachedIdentity,
  readCachedIdentity,
  writeCachedIdentity,
} from '../identity-cache'
import { secureSessionStorage } from '../secure-storage'

jest.mock('../secure-storage', () => ({
  secureSessionStorage: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  },
}))

const storage = secureSessionStorage as jest.Mocked<typeof secureSessionStorage>

describe('offline auth identity cache', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('restores a valid cached identity', async () => {
    storage.getItem.mockResolvedValue(
      JSON.stringify({
        id: 'user-1',
        email: 'person@example.com',
        displayName: 'Person',
      }),
    )

    await expect(readCachedIdentity()).resolves.toEqual({
      id: 'user-1',
      email: 'person@example.com',
      displayName: 'Person',
    })
  })

  it.each(['not-json', '{}', '{"id":"user-1"}'])(
    'rejects an invalid cached identity: %s',
    async (serialized) => {
      storage.getItem.mockResolvedValue(serialized)
      await expect(readCachedIdentity()).resolves.toBeNull()
    },
  )

  it('persists and clears the identity using secure storage', async () => {
    storage.setItem.mockResolvedValue(undefined)
    storage.removeItem.mockResolvedValue(undefined)

    await writeCachedIdentity({
      id: 'user-2',
      email: null,
      displayName: null,
    })
    expect(storage.setItem).toHaveBeenCalledWith(
      'fookus.auth.identity.v1',
      JSON.stringify({ id: 'user-2', email: null, displayName: null }),
    )

    await clearCachedIdentity()
    expect(storage.removeItem).toHaveBeenCalledWith('fookus.auth.identity.v1')
  })
})
