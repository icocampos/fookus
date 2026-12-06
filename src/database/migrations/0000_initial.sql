-- Drizzle Kit source artifact. Runtime uses the equivalent bundled TypeScript migration.
-- UTC timestamps are stored as Unix epoch milliseconds and durations use milliseconds.

CREATE TABLE `local_profiles` (
  `id` text PRIMARY KEY NOT NULL,
  `auth_user_id` text UNIQUE,
  `display_name` text,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  `version` integer DEFAULT 1 NOT NULL,
  `deleted_at` integer
);
--> statement-breakpoint
CREATE TABLE `categories` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL REFERENCES `local_profiles`(`id`) ON DELETE cascade,
  `name` text NOT NULL,
  `color` text NOT NULL,
  `position` integer DEFAULT 0 NOT NULL,
  `is_archived` integer DEFAULT false NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  `version` integer DEFAULT 1 NOT NULL,
  `deleted_at` integer
);
--> statement-breakpoint
CREATE TABLE `focus_sessions` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL REFERENCES `local_profiles`(`id`) ON DELETE cascade,
  `category_id` text REFERENCES `categories`(`id`) ON DELETE set null,
  `mode` text NOT NULL,
  `status` text NOT NULL,
  `started_at` integer NOT NULL,
  `ended_at` integer,
  `completed_at` integer,
  `cancelled_at` integer,
  `focus_duration_ms` integer DEFAULT 0 NOT NULL,
  `break_duration_ms` integer DEFAULT 0 NOT NULL,
  `paused_duration_ms` integer DEFAULT 0 NOT NULL,
  `target_duration_ms` integer,
  `completed_cycles` integer DEFAULT 0 NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  `version` integer DEFAULT 1 NOT NULL,
  `deleted_at` integer
);
--> statement-breakpoint
CREATE TABLE `session_intervals` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL REFERENCES `local_profiles`(`id`) ON DELETE cascade,
  `session_id` text NOT NULL REFERENCES `focus_sessions`(`id`) ON DELETE cascade,
  `kind` text NOT NULL,
  `started_at` integer NOT NULL,
  `ended_at` integer NOT NULL,
  `duration_ms` integer NOT NULL,
  `sequence` integer NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  `version` integer DEFAULT 1 NOT NULL,
  `deleted_at` integer,
  UNIQUE(`session_id`, `sequence`)
);
--> statement-breakpoint
CREATE TABLE `active_sessions` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL UNIQUE REFERENCES `local_profiles`(`id`) ON DELETE cascade,
  `mode` text NOT NULL,
  `status` text NOT NULL,
  `phase` text NOT NULL,
  `started_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  `expires_at` integer,
  `state_json` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `goals` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL REFERENCES `local_profiles`(`id`) ON DELETE cascade,
  `name` text NOT NULL,
  `period` text NOT NULL,
  `target_duration_ms` integer NOT NULL,
  `starts_at` integer NOT NULL,
  `ends_at` integer,
  `is_active` integer DEFAULT true NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  `version` integer DEFAULT 1 NOT NULL,
  `deleted_at` integer
);
--> statement-breakpoint
CREATE TABLE `user_settings` (
  `user_id` text PRIMARY KEY NOT NULL REFERENCES `local_profiles`(`id`) ON DELETE cascade,
  `language` text,
  `follows_system_language` integer DEFAULT true NOT NULL,
  `theme` text DEFAULT 'system' NOT NULL,
  `notifications_enabled` integer DEFAULT true NOT NULL,
  `keep_awake_enabled` integer DEFAULT false NOT NULL,
  `settings_json` text DEFAULT '{}' NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  `version` integer DEFAULT 1 NOT NULL,
  `deleted_at` integer
);
--> statement-breakpoint
CREATE TABLE `achievements` (
  `id` text PRIMARY KEY NOT NULL,
  `key` text NOT NULL UNIQUE,
  `title_translation_key` text NOT NULL,
  `description_translation_key` text NOT NULL,
  `criteria_json` text NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `unlocked_achievements` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL REFERENCES `local_profiles`(`id`) ON DELETE cascade,
  `achievement_id` text NOT NULL REFERENCES `achievements`(`id`) ON DELETE cascade,
  `unlocked_at` integer NOT NULL,
  `created_at` integer NOT NULL,
  UNIQUE(`user_id`, `achievement_id`)
);
--> statement-breakpoint
CREATE TABLE `sync_queue` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL REFERENCES `local_profiles`(`id`) ON DELETE cascade,
  `entity_type` text NOT NULL,
  `entity_id` text NOT NULL,
  `operation` text NOT NULL,
  `payload_json` text,
  `idempotency_key` text NOT NULL UNIQUE,
  `attempt_count` integer DEFAULT 0 NOT NULL,
  `next_attempt_at` integer NOT NULL,
  `last_error` text,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `local_profiles_deleted_at_idx` ON `local_profiles` (`deleted_at`);
--> statement-breakpoint
CREATE INDEX `categories_user_id_idx` ON `categories` (`user_id`);
--> statement-breakpoint
CREATE INDEX `categories_user_position_idx` ON `categories` (`user_id`, `position`);
--> statement-breakpoint
CREATE INDEX `focus_sessions_user_started_at_idx`
  ON `focus_sessions` (`user_id`, `started_at`);
--> statement-breakpoint
CREATE INDEX `focus_sessions_user_completed_at_idx`
  ON `focus_sessions` (`user_id`, `completed_at`);
--> statement-breakpoint
CREATE INDEX `focus_sessions_user_status_idx`
  ON `focus_sessions` (`user_id`, `status`);
--> statement-breakpoint
CREATE INDEX `focus_sessions_category_id_idx` ON `focus_sessions` (`category_id`);
--> statement-breakpoint
CREATE INDEX `session_intervals_user_id_idx` ON `session_intervals` (`user_id`);
--> statement-breakpoint
CREATE INDEX `session_intervals_session_id_idx` ON `session_intervals` (`session_id`);
--> statement-breakpoint
CREATE INDEX `active_sessions_updated_at_idx` ON `active_sessions` (`updated_at`);
--> statement-breakpoint
CREATE INDEX `goals_user_active_idx` ON `goals` (`user_id`, `is_active`);
--> statement-breakpoint
CREATE INDEX `goals_user_period_idx` ON `goals` (`user_id`, `period`);
--> statement-breakpoint
CREATE INDEX `unlocked_achievements_user_id_idx`
  ON `unlocked_achievements` (`user_id`);
--> statement-breakpoint
CREATE INDEX `sync_queue_user_next_attempt_idx`
  ON `sync_queue` (`user_id`, `next_attempt_at`);
--> statement-breakpoint
CREATE INDEX `sync_queue_entity_idx`
  ON `sync_queue` (`user_id`, `entity_type`, `entity_id`);
