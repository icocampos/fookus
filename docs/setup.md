# Development Setup

## Prerequisites

Fookus targets Expo SDK 58, React Native 0.88, and React 19.3.

Install:

- Node.js 22.13 or newer
- npm
- Git
- Android Studio and an Android SDK for local Android development
- Xcode on macOS for local iOS simulator or device builds

Windows cannot build or run the iOS native project locally. Use a macOS machine or an authorized Expo cloud development build for iOS. This repository does not create cloud builds or production releases automatically.

## Install dependencies

From the repository root:

```sh
npm ci
```

Native dependencies are pinned to Expo-compatible versions. When adding an Expo or React Native native module, use:

```sh
npx expo install <package>
```

Do not replace SDK-managed versions with arbitrary package versions. Run `npm run doctor` after dependency changes.

## Environment configuration

External credentials are optional in Phase 1. The local timer, recovery, history, statistics, language, and theme features must start without them.

Create a local file if you need to exercise future integration work:

```powershell
Copy-Item .env.example .env.local
```

Or on macOS and Linux:

```sh
cp .env.example .env.local
```

Available public placeholders are:

- Supabase URL and publishable key
- RevenueCat public iOS and Android SDK keys
- AdMob iOS and Android application and banner IDs
- Google web and iOS OAuth client IDs

`src/config/env.ts` validates these optional public variables with Zod. Empty or missing values keep integrations disabled. Never add a Supabase service-role key, webhook secret, signing credential, private database password, or another server secret to an `EXPO_PUBLIC_` variable.

Local environment files are ignored by Git.

## Development builds

The normal workflow uses Expo Development Builds.

Create and run an Android development build:

```sh
npm run android
```

On macOS, create and run an iOS development build:

```sh
npm run ios
```

After a compatible development client is installed, start Metro with:

```sh
npm start
```

`npm run start:go` starts Expo Go for quick checks when every required native module is available in Expo Go. A development build remains the supported production-oriented workflow, especially once the native app-blocker module is introduced.

Generated `android/` and `ios/` folders are ignored because the project uses Continuous Native Generation. Configure native behavior in `app.json` and Expo config plugins; do not maintain generated native projects by hand.

## Expo cloud build profiles

`eas.json` defines:

- `development`: internal development client
- `preview`: internal distribution build
- `production`: store-oriented build with automatic version increment

Cloud builds require an Expo account and explicit authorization. Preparing these profiles does not build, submit, publish, or charge for anything.

## Common commands

| Command                 | Purpose                                                              |
| ----------------------- | -------------------------------------------------------------------- |
| `npm start`             | Start Metro for a development client                                 |
| `npm run start:go`      | Start Metro in Expo Go mode                                          |
| `npm run android`       | Generate and run the native Android project                          |
| `npm run ios`           | Generate and run the native iOS project on macOS                     |
| `npm run web`           | Start the Metro web target                                           |
| `npm run typecheck`     | Run strict TypeScript validation                                     |
| `npm run lint`          | Run Expo ESLint                                                      |
| `npm run lint:fix`      | Apply safe lint fixes                                                |
| `npm run format`        | Format tracked project files with Prettier                           |
| `npm run format:check`  | Check formatting without writing                                     |
| `npm run test`          | Run Jest tests                                                       |
| `npm run test:coverage` | Run Jest with coverage                                               |
| `npm run i18n:check`    | Validate locale namespaces, keys, types, and interpolation variables |
| `npm run db:generate`   | Generate a Drizzle schema diff into `drizzle/`                       |
| `npm run doctor`        | Validate Expo dependencies and configuration                         |
| `npm run check`         | Run the complete local validation chain                              |

## Database startup

The application opens `fookus.db` lazily. Startup integration must:

1. call `initializeDatabase()`;
2. call `localProfiles.ensure(DEFAULT_LOCAL_PROFILE_ID)`;
3. hydrate preferences;
4. recover the active focus session.

See [database.md](./database.md) before modifying schemas or migrations.

## Validation before review

Run:

```sh
npm run check
```

Then perform device-level checks that static automation cannot replace:

- move an active session between foreground, background, and locked-screen states;
- terminate and relaunch the process during a session;
- deny and grant notification permission;
- change language and theme, then relaunch;
- verify long German text and large accessibility font sizes;
- test at least one Android device and one iOS device before release work.

If an emulator, physical device, macOS host, or external account is unavailable, record the unperformed check explicitly rather than reporting it as passed.
