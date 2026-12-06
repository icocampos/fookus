# Architecture

## Purpose

Fookus is an offline-first Expo application for focus sessions. The Phase 1 architecture keeps core productivity behavior available without a network connection and keeps platform or commercial services behind explicit boundaries.

The dependency direction is:

```text
route screens and components
        |
feature hooks and Zustand stores
        |
pure domain logic and repository interfaces
        |
SQLite repositories and Expo service adapters
        |
native operating-system APIs or future remote services
```

UI code may depend on domain modules. Domain logic must not depend on React components, navigation, advertisements, subscriptions, or authentication providers.

## Runtime model

### Offline-first data flow

SQLite is the source of truth for local productivity data. A focus-session write follows this order:

1. The pure focus engine returns the next deterministic state.
2. The Zustand session store persists an active snapshot or a finalized session locally.
3. TanStack Query caches are invalidated after a completed or deleted session.
4. History and statistics hooks read real data through repositories.
5. The local outbox records synchronizable writes for a future cloud-sync phase.

No network connection is required to start, recover, finish, list, or summarize a local focus session.

### Timer model

`src/core/timer` contains a React-independent, timestamp-based state machine. `Date.now()` is injected through the `Clock` interface, which makes calculations deterministic in tests. Intervals may refresh the visible timer, but elapsed time is always derived from persisted timestamps and accumulated durations.

The engine supports:

- Pomodoro, Free Focus, and Deep Focus modes
- `idle`, `running`, `paused`, `completed`, and `cancelled` states
- focus, short-break, and long-break phases
- pause, resume, reset, skip-break, finish, early termination, and emergency exit transitions
- reconciliation after backgrounding or process termination
- automatic traversal across multiple elapsed Pomodoro phases
- clock-adjustment detection and duplicate-completion protection

`src/stores/focus-session-store.ts` integrates the engine with persistence. Active snapshots are stored per local user and reconciled when the application recovers.

### State ownership

- SQLite owns durable sessions, intervals, history, statistics inputs, goals, settings records, achievements, and sync-outbox entries.
- Zustand owns short-lived client orchestration. The preferences store persists its selected subset through `expo-sqlite/kv-store`.
- TanStack Query owns read caching for repository-backed history and statistics.
- The focus engine owns timer transition rules but does not perform I/O.
- RevenueCat will own premium entitlement truth in Phase 6.
- Supabase will own remote authentication and synchronized recovery data in Phases 3 and 4.

## Application layers

### Routes and presentation

Expo Router owns navigation. Route files should remain thin: read route parameters, compose feature screens, and configure navigator options. Reusable presentation belongs under `src/components`, while feature-specific UI and hooks belong under `src/features`.

The design system uses semantic tokens from `src/theme`, NativeWind utilities, and reusable primitives. Components must not hardcode user-facing strings or theme colors.

### Features

Feature modules group user-facing behavior such as focus, statistics, history, settings, and future authentication or monetization. Cross-feature business rules belong in `src/core`; infrastructure adapters belong in `src/database` or `src/services`.

### Core

`src/core` contains platform-independent or broadly shared behavior:

- `timer`: deterministic focus-session state machine and tests
- `notifications`: Expo notification adapter for permission, scheduling, replacement, and cancellation

The notification adapter is implemented, but Phase 1 still requires orchestration from the application lifecycle and session store before end-of-session notifications are fully exercised on devices.

### Database

`src/database` contains Drizzle schemas, bundled runtime migrations, SQLite initialization, identifiers, and repositories. UI code should use repositories instead of issuing SQL directly. See [database.md](./database.md).

### External services

`src/services` currently defines boundaries for Supabase authentication, RevenueCat subscriptions, and AdMob eligibility. Their production SDKs and credentials are intentionally not connected in Phase 1.

The environment layer validates optional public values with Zod. Missing values leave the corresponding integration disabled and never grant authentication, premium access, or advertisement consent implicitly.

### Native app blocking

`src/features/app-blocker` exposes a platform-neutral contract and an honest unsupported adapter. `modules/app-blocker` reserves the future Expo Module boundary. No native restriction behavior is present in Phase 1, and the application must never simulate success when blocking is unavailable.

## Startup responsibilities

The application root should perform these tasks before rendering data-dependent screens:

1. Hydrate persisted preferences.
2. Initialize i18next from the preference and device locale.
3. Initialize SQLite and run bundled migrations.
4. Ensure `DEFAULT_LOCAL_PROFILE_ID` exists for local-only Phase 1 use.
5. Install providers for theme and TanStack Query.
6. Recover and reconcile any active focus session.
7. Initialize notification behavior without requesting permission until prompted by a user-facing action.

Startup failures must render a localized error state rather than silently dropping local data.

## Cross-cutting constraints

- Store timestamps as UTC Unix epoch milliseconds.
- Name duration fields with an explicit `_ms` suffix.
- Scope every user-owned read and write by local user ID.
- Generate synchronized record IDs as UUIDv4 values.
- Keep translations complete in all five supported locales.
- Respect safe areas, dynamic text, reduced motion, screen readers, and large touch targets.
- Never place ads, paywalls, or marketing in an active session or break.
- Never require remote credentials for local focus functionality.
- Keep platform identifiers opaque outside native app-blocker code.

## Folder responsibilities

```text
src/
  app/          Expo Router route layer
  components/   reusable UI, layout, and feedback components
  config/       validated public environment configuration
  core/         pure timer logic and platform service contracts
  database/     schema, migrations, SQLite client, repositories
  features/     feature-specific hooks, screens, and services
  i18n/         locale mapping, resources, types, and formatting
  providers/    application-wide provider configuration
  services/     future Supabase, RevenueCat, and AdMob boundaries
  stores/       Zustand orchestration and persisted preferences
  theme/        semantic design tokens and theme resolution
  utils/        shared non-domain helpers
modules/
  app-blocker/  reserved native Expo Module boundary for Phase 2
```

Generated `ios` and `android` directories are intentionally ignored. Native configuration belongs in `app.json` and config plugins so Continuous Native Generation can reproduce native projects.
