import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

import type { SupportedStorage } from '@supabase/supabase-js'

const CHUNK_SIZE = 1_800

// SecureStore rejects empty keys and anything outside [A-Za-z0-9._-].
const secureStoreKey = (key: string) => key.replace(/[^A-Za-z0-9._-]/g, '_')
const manifestKey = (key: string) => `${secureStoreKey(key)}.manifest`
const chunkKey = (key: string, index: number) =>
  `${secureStoreKey(key)}.${index}`

const webStorage: SupportedStorage = {
  getItem: (key) =>
    Promise.resolve(globalThis.localStorage?.getItem(key) ?? null),
  setItem: (key, value) => {
    globalThis.localStorage?.setItem(key, value)
    return Promise.resolve()
  },
  removeItem: (key) => {
    globalThis.localStorage?.removeItem(key)
    return Promise.resolve()
  },
}

const nativeStorage: SupportedStorage = {
  async getItem(key) {
    const countValue = await SecureStore.getItemAsync(manifestKey(key))
    if (!countValue) return null

    const count = Number(countValue)
    if (!Number.isSafeInteger(count) || count < 1) return null

    const chunks = await Promise.all(
      Array.from({ length: count }, (_, index) =>
        SecureStore.getItemAsync(chunkKey(key, index)),
      ),
    )
    return chunks.every((chunk) => chunk !== null) ? chunks.join('') : null
  },
  async setItem(key, value) {
    const previousCount = Number(
      (await SecureStore.getItemAsync(manifestKey(key))) ?? 0,
    )
    const chunks = value.match(new RegExp(`.{1,${CHUNK_SIZE}}`, 'gs')) ?? ['']

    await Promise.all(
      chunks.map((chunk, index) =>
        SecureStore.setItemAsync(chunkKey(key, index), chunk),
      ),
    )
    await SecureStore.setItemAsync(manifestKey(key), String(chunks.length))

    await Promise.all(
      Array.from(
        { length: Math.max(0, previousCount - chunks.length) },
        (_, index) =>
          SecureStore.deleteItemAsync(chunkKey(key, chunks.length + index)),
      ),
    )
  },
  async removeItem(key) {
    const count = Number(
      (await SecureStore.getItemAsync(manifestKey(key))) ?? 0,
    )
    await Promise.all([
      SecureStore.deleteItemAsync(manifestKey(key)),
      ...Array.from({ length: count }, (_, index) =>
        SecureStore.deleteItemAsync(chunkKey(key, index)),
      ),
    ])
  },
}

export const secureSessionStorage =
  Platform.OS === 'web' ? webStorage : nativeStorage
