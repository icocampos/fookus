import { randomUUID } from 'expo-crypto'

export const createDatabaseId = (): string => randomUUID()
