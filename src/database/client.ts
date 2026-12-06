import { drizzle } from 'drizzle-orm/expo-sqlite'
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite'

import { runMigrations } from './migrations'
import * as schema from './schema'

export const DATABASE_NAME = 'fookus.db'

const createDrizzleDatabase = (sqliteDatabase: SQLiteDatabase) =>
  drizzle(sqliteDatabase, { schema })

let sqliteDatabase: SQLiteDatabase | undefined
let drizzleDatabase: ReturnType<typeof createDrizzleDatabase> | undefined

export const getSQLiteDatabase = (): SQLiteDatabase => {
  if (sqliteDatabase) {
    return sqliteDatabase
  }

  const nextDatabase = openDatabaseSync(DATABASE_NAME, {
    enableChangeListener: true,
  })

  nextDatabase.execSync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
  `)
  runMigrations(nextDatabase)
  sqliteDatabase = nextDatabase

  return nextDatabase
}

export const getDatabase = (): ReturnType<typeof createDrizzleDatabase> => {
  if (!drizzleDatabase) {
    drizzleDatabase = createDrizzleDatabase(getSQLiteDatabase())
  }

  return drizzleDatabase
}

export const initializeDatabase = (): Promise<void> => {
  getDatabase()

  return Promise.resolve()
}
