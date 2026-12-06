import { initialMigrationSql } from './0000-initial'

import type { SQLiteDatabase } from 'expo-sqlite'

interface Migration {
  readonly version: number
  readonly name: string
  readonly sql: string
}

const migrations: readonly Migration[] = [
  {
    version: 1,
    name: '0000_initial',
    sql: initialMigrationSql,
  },
]

export const runMigrations = (database: SQLiteDatabase): void => {
  database.execSync(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY NOT NULL,
      name TEXT NOT NULL UNIQUE,
      applied_at INTEGER NOT NULL
    );
  `)

  const applied = new Set(
    database
      .getAllSync<{ version: number }>('SELECT version FROM schema_migrations')
      .map(({ version }) => version),
  )

  for (const migration of migrations) {
    if (applied.has(migration.version)) {
      continue
    }

    database.withTransactionSync(() => {
      database.execSync(migration.sql)
      database.runSync(
        'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)',
        migration.version,
        migration.name,
        Date.now(),
      )
      database.execSync(`PRAGMA user_version = ${migration.version}`)
    })
  }
}

export { migrations }
