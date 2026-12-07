# Fookus

Fookus is an offline-first focus-session mobile application built with Expo and React Native.

It provides a deterministic timer for Pomodoro, Free Focus, and Deep Focus workflows, persists sessions locally, and prepares the foundation for history, statistics, authentication, synchronization, app blocking, subscriptions, and advertisements.

## Project status

Phase 1 foundations are implemented. Local focus sessions, timer recovery, SQLite persistence, history and statistics repositories, themes, and five-language support are available.

Supabase, RevenueCat, AdMob, native app blocking, and cloud synchronization are not yet production-integrated. Optional environment values only enable future service boundaries; missing values do not disable local focus functionality.

See the [product roadmap](./docs/roadmap.md) for the full phase plan and integration status.

## Features

- Pomodoro, Free Focus, and Deep Focus timer modes
- Pause, resume, reset, break skip, finish, and emergency exit actions
- Timestamp-based timer reconciliation after backgrounding or process restart
- Local SQLite storage with versioned migrations
- Session history and statistics
- Light, dark, and system themes
- English, Spanish, Brazilian Portuguese, Italian, and German interfaces
- Offline operation without authentication or external credentials
- Local notification adapter and future native app-blocking boundary

## Technology

- Expo SDK 58
- React Native 0.88
- React 19.3
- Expo Router
- TypeScript
- NativeWind and Tailwind CSS
- Expo SQLite and Drizzle ORM
- Zustand
- TanStack Query
- i18next and expo-localization
- Jest and Testing Library

## Requirements

- Node.js 22.13 or newer
- npm
- Git
- Android Studio and an Android SDK for local Android builds
- Xcode on macOS for local iOS builds

iOS native builds require macOS or an authorized Expo cloud development build.

## Installation

Install the pinned dependencies:

```sh
npm ci
```

Optional external services require environment configuration:

```powershell
Copy-Item .env.example .env.local
```

On macOS or Linux:

```sh
cp .env.example .env.local
```

Add values only for integrations you intend to exercise. All values in `.env.example` are public Expo variables, not server secrets.

| Variable group             | Purpose                                            |
| -------------------------- | -------------------------------------------------- |
| `EXPO_PUBLIC_SUPABASE_*`   | Future Supabase authentication and synchronization |
| `EXPO_PUBLIC_REVENUECAT_*` | Future RevenueCat subscription SDK                 |
| `EXPO_PUBLIC_ADMOB_*`      | Future Google AdMob application and banner IDs     |
| `EXPO_PUBLIC_GOOGLE_*`     | Future Google OAuth client IDs                     |

The environment parser validates optional values with Zod. Missing or invalid values leave the relevant integration unavailable.

Never place service-role keys, webhook secrets, signing credentials, database passwords, or other server credentials in `EXPO_PUBLIC_*` variables.

## Running the app

Start Metro for a development build:

```sh
npm start
```

Start an Android development build:

```sh
npm run android
```

Start an iOS development build on macOS:

```sh
npm run ios
```

Start Expo Go mode for compatible quick checks:

```sh
npm run start:go
```

Start the web target:

```sh
npm run web
```

Native `android/` and `ios/` directories are generated and ignored. Native configuration is maintained in `app.json` and Expo config plugins.

## Validation commands

| Command                 | Purpose                                            |
| ----------------------- | -------------------------------------------------- |
| `npm run typecheck`     | Run strict TypeScript validation                   |
| `npm run lint`          | Run Expo ESLint                                    |
| `npm run lint:fix`      | Apply safe lint fixes                              |
| `npm run format`        | Format project files with Prettier                 |
| `npm run format:check`  | Check formatting without writing                   |
| `npm run test`          | Run Jest tests                                     |
| `npm run test:coverage` | Run Jest with coverage                             |
| `npm run i18n:check`    | Validate locale parity and interpolation variables |
| `npm run db:generate`   | Generate a Drizzle schema diff                     |
| `npm run doctor`        | Diagnose Expo dependency and configuration issues  |
| `npm run check`         | Run the complete local validation chain            |

For the final integrated application, run:

```sh
npm run check
```

Static validation should be followed by device checks for timer recovery, notifications, language, theme, accessibility, and platform behavior. The [development setup guide](./docs/setup.md) lists the recommended manual verification matrix.

## Database

Fookus stores local productivity data in `fookus.db` using Expo SQLite and Drizzle ORM. The database is the source of truth for local sessions and the local sync outbox.

Application startup initializes the database and bundled migrations, ensures the local profile exists, hydrates preferences, and reconciles active sessions.

See [database documentation](./docs/database.md) for schemas, migration rules, repositories, and testing guidance.

## Architecture

The application follows a dependency direction from route and presentation code through feature hooks and stores, domain logic, repositories, and platform adapters.

- `src/app/` is the intended Expo Router route layer
- `src/components/` contains reusable presentation components
- `src/features/` contains feature-specific UI, hooks, and services
- `src/core/` contains the timer engine and shared platform contracts
- `src/database/` contains SQLite schemas, migrations, and repositories
- `src/stores/` contains Zustand orchestration
- `src/i18n/` contains locale resources and formatting
- `src/services/` contains future external service boundaries
- `src/theme/` contains design tokens and theme behavior
- `modules/app-blocker/` reserves the future native module boundary

See [architecture documentation](./docs/architecture.md) for data flow and state ownership.

## Documentation

- [Development setup](./docs/setup.md)
- [Architecture](./docs/architecture.md)
- [Local database](./docs/database.md)
- [Internationalization](./docs/internationalization.md)
- [Monetization boundaries](./docs/monetization.md)
- [External services setup](./docs/external-services-setup.md)
- [Native app-blocking feasibility](./docs/native-app-blocking.md)
- [Product roadmap](./docs/roadmap.md)

## Security and privacy

- Local session data is not encrypted by Expo SQLite by default.
- Public mobile SDK values may be stored in the client bundle.
- Private credentials must remain outside the repository and mobile bundle.
- Local restriction identifiers and device-specific blocking data should remain local whenever possible.
- The app must report unsupported or denied native restrictions honestly.

## License

This project includes the MIT License in [LICENSE](./LICENSE).
