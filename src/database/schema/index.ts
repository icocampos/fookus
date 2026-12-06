import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core'

const focusModes = ['pomodoro', 'free', 'deep-focus'] as const
const sessionStatuses = [
  'idle',
  'running',
  'paused',
  'completed',
  'cancelled',
] as const
const sessionPhases = ['focus', 'short-break', 'long-break'] as const
const intervalKinds = ['focus', 'short-break', 'long-break', 'paused'] as const
const themePreferences = ['system', 'light', 'dark'] as const
const syncOperations = ['upsert', 'delete'] as const
const syncEntityTypes = [
  'profile',
  'focus-session',
  'session-interval',
  'category',
  'goal',
  'settings',
] as const

export const localProfiles = sqliteTable(
  'local_profiles',
  {
    id: text('id').primaryKey(),
    authUserId: text('auth_user_id'),
    displayName: text('display_name'),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
    version: integer('version').notNull().default(1),
    deletedAt: integer('deleted_at'),
  },
  (table) => [
    uniqueIndex('local_profiles_auth_user_id_unique').on(table.authUserId),
    index('local_profiles_deleted_at_idx').on(table.deletedAt),
  ],
)

export const categories = sqliteTable(
  'categories',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => localProfiles.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    color: text('color').notNull(),
    position: integer('position').notNull().default(0),
    isArchived: integer('is_archived', { mode: 'boolean' })
      .notNull()
      .default(false),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
    version: integer('version').notNull().default(1),
    deletedAt: integer('deleted_at'),
  },
  (table) => [
    index('categories_user_id_idx').on(table.userId),
    index('categories_user_position_idx').on(table.userId, table.position),
  ],
)

export const focusSessions = sqliteTable(
  'focus_sessions',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => localProfiles.id, { onDelete: 'cascade' }),
    categoryId: text('category_id').references(() => categories.id, {
      onDelete: 'set null',
    }),
    mode: text('mode', { enum: focusModes }).notNull(),
    status: text('status', { enum: sessionStatuses }).notNull(),
    startedAt: integer('started_at').notNull(),
    endedAt: integer('ended_at'),
    completedAt: integer('completed_at'),
    cancelledAt: integer('cancelled_at'),
    focusDurationMs: integer('focus_duration_ms').notNull().default(0),
    breakDurationMs: integer('break_duration_ms').notNull().default(0),
    pausedDurationMs: integer('paused_duration_ms').notNull().default(0),
    targetDurationMs: integer('target_duration_ms'),
    completedCycles: integer('completed_cycles').notNull().default(0),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
    version: integer('version').notNull().default(1),
    deletedAt: integer('deleted_at'),
  },
  (table) => [
    index('focus_sessions_user_started_at_idx').on(
      table.userId,
      table.startedAt,
    ),
    index('focus_sessions_user_completed_at_idx').on(
      table.userId,
      table.completedAt,
    ),
    index('focus_sessions_user_status_idx').on(table.userId, table.status),
    index('focus_sessions_category_id_idx').on(table.categoryId),
  ],
)

export const sessionIntervals = sqliteTable(
  'session_intervals',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => localProfiles.id, { onDelete: 'cascade' }),
    sessionId: text('session_id')
      .notNull()
      .references(() => focusSessions.id, { onDelete: 'cascade' }),
    kind: text('kind', { enum: intervalKinds }).notNull(),
    startedAt: integer('started_at').notNull(),
    endedAt: integer('ended_at').notNull(),
    durationMs: integer('duration_ms').notNull(),
    sequence: integer('sequence').notNull(),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
    version: integer('version').notNull().default(1),
    deletedAt: integer('deleted_at'),
  },
  (table) => [
    uniqueIndex('session_intervals_session_sequence_unique').on(
      table.sessionId,
      table.sequence,
    ),
    index('session_intervals_user_id_idx').on(table.userId),
    index('session_intervals_session_id_idx').on(table.sessionId),
  ],
)

export const activeSessions = sqliteTable(
  'active_sessions',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => localProfiles.id, { onDelete: 'cascade' }),
    mode: text('mode', { enum: focusModes }).notNull(),
    status: text('status', { enum: sessionStatuses }).notNull(),
    phase: text('phase', { enum: sessionPhases }).notNull(),
    startedAt: integer('started_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
    expiresAt: integer('expires_at'),
    stateJson: text('state_json').notNull(),
  },
  (table) => [
    uniqueIndex('active_sessions_user_id_unique').on(table.userId),
    index('active_sessions_updated_at_idx').on(table.updatedAt),
  ],
)

export const goals = sqliteTable(
  'goals',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => localProfiles.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    period: text('period', { enum: ['daily', 'weekly', 'monthly'] }).notNull(),
    targetDurationMs: integer('target_duration_ms').notNull(),
    startsAt: integer('starts_at').notNull(),
    endsAt: integer('ends_at'),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
    version: integer('version').notNull().default(1),
    deletedAt: integer('deleted_at'),
  },
  (table) => [
    index('goals_user_active_idx').on(table.userId, table.isActive),
    index('goals_user_period_idx').on(table.userId, table.period),
  ],
)

export const userSettings = sqliteTable('user_settings', {
  userId: text('user_id')
    .primaryKey()
    .references(() => localProfiles.id, { onDelete: 'cascade' }),
  language: text('language'),
  followsSystemLanguage: integer('follows_system_language', { mode: 'boolean' })
    .notNull()
    .default(true),
  theme: text('theme', { enum: themePreferences }).notNull().default('system'),
  notificationsEnabled: integer('notifications_enabled', { mode: 'boolean' })
    .notNull()
    .default(true),
  keepAwakeEnabled: integer('keep_awake_enabled', { mode: 'boolean' })
    .notNull()
    .default(false),
  settingsJson: text('settings_json').notNull().default('{}'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
  version: integer('version').notNull().default(1),
  deletedAt: integer('deleted_at'),
})

export const achievements = sqliteTable('achievements', {
  id: text('id').primaryKey(),
  key: text('key').notNull().unique(),
  titleTranslationKey: text('title_translation_key').notNull(),
  descriptionTranslationKey: text('description_translation_key').notNull(),
  criteriaJson: text('criteria_json').notNull(),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
})

export const unlockedAchievements = sqliteTable(
  'unlocked_achievements',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => localProfiles.id, { onDelete: 'cascade' }),
    achievementId: text('achievement_id')
      .notNull()
      .references(() => achievements.id, { onDelete: 'cascade' }),
    unlockedAt: integer('unlocked_at').notNull(),
    createdAt: integer('created_at').notNull(),
  },
  (table) => [
    uniqueIndex('unlocked_achievements_user_achievement_unique').on(
      table.userId,
      table.achievementId,
    ),
    index('unlocked_achievements_user_id_idx').on(table.userId),
  ],
)

export const syncQueue = sqliteTable(
  'sync_queue',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => localProfiles.id, { onDelete: 'cascade' }),
    entityType: text('entity_type', { enum: syncEntityTypes }).notNull(),
    entityId: text('entity_id').notNull(),
    operation: text('operation', { enum: syncOperations }).notNull(),
    payloadJson: text('payload_json'),
    idempotencyKey: text('idempotency_key').notNull().unique(),
    attemptCount: integer('attempt_count').notNull().default(0),
    nextAttemptAt: integer('next_attempt_at').notNull(),
    lastError: text('last_error'),
    createdAt: integer('created_at').notNull(),
    updatedAt: integer('updated_at').notNull(),
  },
  (table) => [
    index('sync_queue_user_next_attempt_idx').on(
      table.userId,
      table.nextAttemptAt,
    ),
    index('sync_queue_entity_idx').on(
      table.userId,
      table.entityType,
      table.entityId,
    ),
  ],
)

export type LocalProfileRow = typeof localProfiles.$inferSelect
export type FocusSessionRow = typeof focusSessions.$inferSelect
export type NewFocusSessionRow = typeof focusSessions.$inferInsert
export type SessionIntervalRow = typeof sessionIntervals.$inferSelect
export type ActiveSessionRow = typeof activeSessions.$inferSelect
export type CategoryRow = typeof categories.$inferSelect
export type GoalRow = typeof goals.$inferSelect
export type UserSettingsRow = typeof userSettings.$inferSelect
