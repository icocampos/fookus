# External services setup

Fookus Phase 1 does not require Supabase, RevenueCat, AdMob, or remote push credentials. The focus timer, local history, statistics, language, theme, and active-session recovery use SQLite and must work offline.

## Run the local application first

1. Install the current Expo Go version that supports Expo SDK 58.
2. Install dependencies:

   ```bash
   npm install
   npx expo install --fix
   ```

3. Start with a clean Metro cache:

   ```bash
   npm run start:go -- --clear
   ```

4. Scan the QR code from Expo Go.

If the local database error remains, read the technical message displayed below the translated error in development mode and the `[Fookus bootstrap]` entry in the Expo terminal. Clearing Expo Go application storage also clears all local Fookus sessions, so only do this when losing local development data is acceptable.

## Development build

Expo Go is useful for the offline core, but RevenueCat and Google Mobile Ads require native modules. Use a development build before integrating them.

```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --platform android --profile development
```

Install the generated APK from the EAS build page, then run `npm run start`.

Do not run `eas init`, create paid builds, or publish releases from automation without explicit project-owner authorization.

## Supabase

Supabase is planned for authentication, profiles, and cloud synchronization. It is not the source of truth for local productivity data.

1. Create a project at [database.new](https://database.new/).
2. Open **Project Settings → API**.
3. Copy the project URL and publishable key into a local `.env` file:

   ```dotenv
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
   ```

   `EXPO_PUBLIC_SUPABASE_KEY` is accepted as an alias of the publishable key.

4. Never put a service-role key, database password, JWT secret, or webhook secret in an `EXPO_PUBLIC_` variable.
5. When Phase 3 starts, install the client:

   ```bash
   npx expo install @supabase/supabase-js react-native-url-polyfill
   ```

6. Configure the redirect URL `fookus://**` for OAuth and password recovery.
7. Create remote tables through versioned SQL migrations and enable Row Level Security for every user-owned table.
8. Add policies based on `auth.uid() = user_id`; test two separate users before enabling synchronization.

Use the authenticated Supabase UUID as the future RevenueCat App User ID. Local sessions must continue to work when Supabase is offline.

## RevenueCat

RevenueCat requires a development build for real store purchases.

1. Create a RevenueCat project and start with its Test Store.
2. Create these identifiers:
   - Entitlement: `pro`
   - Offering: `default`
   - Product: `fookus_pro_monthly`
3. Attach the monthly product to `pro` and add it to `default`.
4. Add Android and iOS apps using package/bundle identifier `app.fookus.mobile`.
5. Install the SDK when Phase 6 begins:

   ```bash
   npx expo install react-native-purchases
   ```

6. Put only public platform SDK keys in `.env`:

   ```dotenv
   EXPO_PUBLIC_REVENUECAT_IOS_API_KEY=appl_...
   EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY=goog_...
   ```

7. Always read the localized product price from the store offering.
8. Treat active RevenueCat entitlements as the source of truth. A local boolean must never grant permanent Pro access.

## Google AdMob and consent

AdMob also requires a development build.

1. Create Android and iOS apps in AdMob with the production identifiers.
2. Configure GDPR/EEA and IDFA messages in **Privacy & messaging**.
3. Install the native package when Phase 7 begins:

   ```bash
   npx expo install react-native-google-mobile-ads expo-build-properties
   ```

4. Add public IDs to `.env`:

   ```dotenv
   EXPO_PUBLIC_ADMOB_IOS_APP_ID=
   EXPO_PUBLIC_ADMOB_ANDROID_APP_ID=
   EXPO_PUBLIC_ADMOB_IOS_BANNER_ID=
   EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID=
   ```

5. Configure the Expo plugin and delay app measurement until consent is resolved.
6. Use official test ad units in development.
7. Do not request ads before entitlement and consent states are resolved.
8. Never show ads during active sessions, breaks, onboarding, authentication, settings, purchase screens, or emergency exits.

## Notifications

Local focus notifications do not require Supabase or an Expo push token. On Android, Expo Go supports local notifications but does not support remote push notifications. Remote push testing requires a development build and an EAS project ID.

## Required order

1. Confirm the offline core in Expo Go.
2. Create a development build.
3. Add Supabase authentication and RLS.
4. Add cloud synchronization.
5. Add RevenueCat and verify Test Store entitlements.
6. Add AdMob only after entitlement and consent handling are complete.
