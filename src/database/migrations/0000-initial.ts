export const initialMigrationSql = `
CREATE TABLE IF NOT EXISTS local_profiles (
  id TEXT PRIMARY KEY NOT NULL,
  auth_user_id TEXT UNIQUE,
  display_name TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  deleted_at INTEGER
);

CREATE INDEX IF NOT EXISTS local_profiles_deleted_at_idx
  ON local_profiles (deleted_at);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES local_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  is_archived INTEGER NOT NULL DEFAULT 0 CHECK (is_archived IN (0, 1)),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  deleted_at INTEGER
);

CREATE INDEX IF NOT EXISTS categories_user_id_idx ON categories (user_id);
CREATE INDEX IF NOT EXISTS categories_user_position_idx ON categories (user_id, position);

CREATE TABLE IF NOT EXISTS focus_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES local_profiles(id) ON DELETE CASCADE,
  category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
  mode TEXT NOT NULL CHECK (mode IN ('pomodoro', 'free', 'deep-focus')),
  status TEXT NOT NULL CHECK (status IN ('idle', 'running', 'paused', 'completed', 'cancelled')),
  started_at INTEGER NOT NULL,
  ended_at INTEGER,
  completed_at INTEGER,
  cancelled_at INTEGER,
  focus_duration_ms INTEGER NOT NULL DEFAULT 0 CHECK (focus_duration_ms >= 0),
  break_duration_ms INTEGER NOT NULL DEFAULT 0 CHECK (break_duration_ms >= 0),
  paused_duration_ms INTEGER NOT NULL DEFAULT 0 CHECK (paused_duration_ms >= 0),
  target_duration_ms INTEGER CHECK (target_duration_ms IS NULL OR target_duration_ms >= 0),
  completed_cycles INTEGER NOT NULL DEFAULT 0 CHECK (completed_cycles >= 0),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  deleted_at INTEGER
);

CREATE INDEX IF NOT EXISTS focus_sessions_user_started_at_idx
  ON focus_sessions (user_id, started_at);
CREATE INDEX IF NOT EXISTS focus_sessions_user_completed_at_idx
  ON focus_sessions (user_id, completed_at);
CREATE INDEX IF NOT EXISTS focus_sessions_user_status_idx
  ON focus_sessions (user_id, status);
CREATE INDEX IF NOT EXISTS focus_sessions_category_id_idx
  ON focus_sessions (category_id);

CREATE TABLE IF NOT EXISTS session_intervals (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES local_profiles(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL REFERENCES focus_sessions(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('focus', 'short-break', 'long-break', 'paused')),
  started_at INTEGER NOT NULL,
  ended_at INTEGER NOT NULL,
  duration_ms INTEGER NOT NULL CHECK (duration_ms >= 0),
  sequence INTEGER NOT NULL CHECK (sequence >= 0),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  deleted_at INTEGER,
  UNIQUE (session_id, sequence)
);

CREATE INDEX IF NOT EXISTS session_intervals_user_id_idx
  ON session_intervals (user_id);
CREATE INDEX IF NOT EXISTS session_intervals_session_id_idx
  ON session_intervals (session_id);

CREATE TABLE IF NOT EXISTS active_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL UNIQUE REFERENCES local_profiles(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('pomodoro', 'free', 'deep-focus')),
  status TEXT NOT NULL CHECK (status IN ('idle', 'running', 'paused', 'completed', 'cancelled')),
  phase TEXT NOT NULL CHECK (phase IN ('focus', 'short-break', 'long-break')),
  started_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  expires_at INTEGER,
  state_json TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS active_sessions_updated_at_idx
  ON active_sessions (updated_at);

CREATE TABLE IF NOT EXISTS goals (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES local_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  period TEXT NOT NULL CHECK (period IN ('daily', 'weekly', 'monthly')),
  target_duration_ms INTEGER NOT NULL CHECK (target_duration_ms > 0),
  starts_at INTEGER NOT NULL,
  ends_at INTEGER,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  deleted_at INTEGER
);

CREATE INDEX IF NOT EXISTS goals_user_active_idx ON goals (user_id, is_active);
CREATE INDEX IF NOT EXISTS goals_user_period_idx ON goals (user_id, period);

CREATE TABLE IF NOT EXISTS user_settings (
  user_id TEXT PRIMARY KEY NOT NULL REFERENCES local_profiles(id) ON DELETE CASCADE,
  language TEXT,
  follows_system_language INTEGER NOT NULL DEFAULT 1 CHECK (follows_system_language IN (0, 1)),
  theme TEXT NOT NULL DEFAULT 'system' CHECK (theme IN ('system', 'light', 'dark')),
  notifications_enabled INTEGER NOT NULL DEFAULT 1 CHECK (notifications_enabled IN (0, 1)),
  keep_awake_enabled INTEGER NOT NULL DEFAULT 0 CHECK (keep_awake_enabled IN (0, 1)),
  settings_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  deleted_at INTEGER
);

CREATE TABLE IF NOT EXISTS achievements (
  id TEXT PRIMARY KEY NOT NULL,
  key TEXT NOT NULL UNIQUE,
  title_translation_key TEXT NOT NULL,
  description_translation_key TEXT NOT NULL,
  criteria_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS unlocked_achievements (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES local_profiles(id) ON DELETE CASCADE,
  achievement_id TEXT NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  unlocked_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE (user_id, achievement_id)
);

CREATE INDEX IF NOT EXISTS unlocked_achievements_user_id_idx
  ON unlocked_achievements (user_id);

CREATE TABLE IF NOT EXISTS sync_queue (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES local_profiles(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('profile', 'focus-session', 'session-interval', 'category', 'goal', 'settings')),
  entity_id TEXT NOT NULL,
  operation TEXT NOT NULL CHECK (operation IN ('upsert', 'delete')),
  payload_json TEXT,
  idempotency_key TEXT NOT NULL UNIQUE,
  attempt_count INTEGER NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  next_attempt_at INTEGER NOT NULL,
  last_error TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS sync_queue_user_next_attempt_idx
  ON sync_queue (user_id, next_attempt_at);
CREATE INDEX IF NOT EXISTS sync_queue_entity_idx
  ON sync_queue (user_id, entity_type, entity_id);
`
