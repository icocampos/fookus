# Local Database

## Role in Phase 1

Fookus uses Expo SQLite as the durable local source of truth and Drizzle ORM for typed schema definitions. The database file is `fookus.db`. Local focus features must continue to work without Supabase or another remote service.

`src/database/client.ts` opens the database lazily, enables change listeners, applies the following pragmas, and runs versioned migrations:

```sql
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
PRAGMA busy_timeout = 5000;
```

The database is not encrypted by default. Sensitive credentials and platform secrets do not belong in these tables.

## Time, duration, and identity conventions

- Timestamps are UTC Unix epoch milliseconds stored as SQLite integers.
- Duration columns use explicit `_ms` names.
- Records intended for synchronization use UUIDv4 text identifiers.
- `DEFAULT_LOCAL_PROFILE_ID` identifies the Phase 1 local profile.
- Every user-owned query includes `user_id`, which prepares safe account switching later.
- Synchronizable records use `version` and `deleted_at` fields instead of destructive deletion where remote propagation will be required.

Calendar grouping for statistics converts stored UTC timestamps to the device's local date at query time.

## Schema

| Table                   | Purpose                                                                         |
| ----------------------- | ------------------------------------------------------------------------------- |
| `local_profiles`        | Local identity boundary and optional future Supabase user mapping               |
| `focus_sessions`        | Finalized focus or cancelled session summaries                                  |
| `session_intervals`     | Ordered focus, break, and paused intervals for a session                        |
| `active_sessions`       | One recoverable active snapshot per local user                                  |
| `categories`            | User-owned session categories                                                   |
| `goals`                 | Daily, weekly, or monthly duration targets                                      |
| `user_settings`         | Durable language, theme, notification, keep-awake, and extensible settings data |
| `achievements`          | Local achievement definitions using translation keys                            |
| `unlocked_achievements` | User-owned achievement unlocks                                                  |
| `sync_queue`            | Transactional local outbox for future remote synchronization                    |

Foreign keys use cascade behavior for user removal. Category removal sets the corresponding session category to `NULL`, preserving history.

Indexes cover user and time-based history reads, completed-session statistics, active-session lookup, category ordering, active goals, unlocked achievements, and ready outbox operations.

## Migrations

Runtime migration files live under `src/database/migrations`:

- `0000-initial.ts` is the bundled SQL used by the application.
- `0000_initial.sql` is the reviewed SQL artifact for schema inspection and Drizzle workflows.
- `index.ts` creates `schema_migrations`, applies missing migrations transactionally, and updates SQLite `user_version`.

Drizzle Kit reads `src/database/schema/index.ts` through `drizzle.config.ts`:

```sh
npm run db:generate
```

Generated output is written to the ignored `drizzle/` directory. It is not automatically executed by the mobile runtime. For each schema change:

1. Update the Drizzle schema.
2. Generate and review the SQL diff.
3. Add a new immutable, sequential runtime migration.
4. Add the migration to `src/database/migrations/index.ts`.
5. Test both a fresh database and an upgrade from the preceding version.
6. Never edit an already released migration to change production behavior.

Do not use interpolated user values with `execSync` or `execAsync`. Repository values must use bound parameters.

## Repository API

Call `initializeDatabase()` during application startup. `getRepositories()` returns a lazy singleton used by the stores and feature hooks.

### Local profiles

`SQLiteLocalProfileRepository` provides:

- `ensure(profileId, options)` to create a profile and default settings transactionally
- `get(profileId)` to read a non-deleted profile

Phase 1 must call `ensure(DEFAULT_LOCAL_PROFILE_ID)` before settings or session writes because foreign keys are enabled.

### Settings

`SQLiteSettingsRepository` provides `get(userId)` and `save(settings)`. It stores language and theme choices alongside notification and keep-awake settings. The Zustand preferences store currently uses `expo-sqlite/kv-store` for immediate hydration; any future consolidation must preserve a single clear source for each setting and include a migration.

### Active sessions

`SQLiteActiveSessionRepository` provides:

- `save(snapshot)` with one active row per user through an upsert
- `getForUser(userId)` for process-restart recovery
- `clear(userId, sessionId?)` for safe cleanup

The snapshot stores versioned focus-engine state as JSON. Recovery validates the shape before reconciling timestamps.

### Finalized sessions and history

`SQLiteSessionRepository` provides:

- `saveFinalized(session)`, which inserts a finalized session once, inserts intervals, enqueues an idempotent outbox operation, and clears the matching active row in one transaction
- `listHistory(filter)`, with user, time, mode, status, limit, and offset filters
- `delete(userId, sessionId)`, which soft-deletes the session and enqueues a delete operation
- `getStatistics(userId, boundaries)`, which calculates real daily, weekly, monthly, average, total, and streak values
- `getDailyActivity(userId, from, to)`, which returns real local-calendar activity buckets

`saveFinalized` returns `false` when the session ID was already persisted. This is the repository-level duplicate-completion guard.

## Outbox status

The `sync_queue` table and transactional enqueue behavior prepare the local-write-first model. No worker currently uploads it. Phase 4 must implement:

- network-aware retries with exponential backoff
- idempotent remote operations
- version-based incremental pulls
- tombstone propagation
- conflict resolution
- safe queue isolation during account changes
- explicit error inspection and recovery

Until Phase 4, outbox rows remain local and no cloud synchronization is claimed.

## Testing guidance

Database work should cover:

- fresh migration and incremental upgrade paths
- active-session replacement and recovery
- duplicate finalization
- transaction rollback after an interval failure
- user isolation for every repository method
- soft deletion and outbox creation
- DST and local-date boundaries in statistics
- zero-session and cancelled-session summaries

Run static validation with:

```sh
npm run typecheck
npm run lint
npm run test
```
