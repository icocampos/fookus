# Native application blocking feasibility

## Status

Phase 2 includes a local Expo Module for Android and iOS. It establishes the native boundary, permission checks, permission entry points, restriction status, and emergency stop behavior. On iOS it also presents the system Family Activity picker, stores the opaque selection in an App Group, and applies Managed Settings shields during Deep Focus. The app exposes these states under Settings > App blocking, including a manual status refresh and immediate restriction cleanup. Session completion, cancellation, and recovery without an active session also perform best-effort cleanup.

## iOS

The supported Apple path uses Family Controls, Managed Settings, Device Activity, and privacy-preserving application tokens.

- A development build is required; Expo Go cannot contain the custom module.
- The Family Controls capability must be enabled before requesting authorization.
- Distribution requires registering the app and any Screen Time extensions for the Family Controls entitlement.
- The module reports `full` after it is compiled into an entitled development build.
- The SwiftUI `FamilyActivityPicker` writes its `Codable` opaque selection directly to `group.app.fookus.mobile`. JavaScript receives only boolean completion and status values.
- Starting or recovering a running Deep Focus session reapplies the selected application, category, and web-domain shields. Completion, cancellation, emergency exit, or recovery without an active session clears them.
- JavaScript must never receive bundle identifiers selected through Family Controls.
- Emergency exit calls `ManagedSettingsStore.clearAllSettings()` so users can regain device control.

Do not enable the Family Controls entitlement in production signing until Apple has approved the use case and the provisioning profiles include it.

## Android

Android Usage Access is a special app-op granted by the user from system settings. Declaring `android.permission.PACKAGE_USAGE_STATS` does not grant access automatically.

- The module opens `Settings.ACTION_USAGE_ACCESS_SETTINGS` and checks the app-op state.
- UsageStatsManager provides observation only. It does not provide a supported API for blocking another application.
- The current module therefore reports `monitor-only` and never simulates a successful restriction.
- Fookus will not implement an Accessibility Service workaround, overlay trap, launcher hijack, device-admin abuse, or other policy-violating control.
- A future effective Android restriction needs a separately reviewed, policy-compliant mechanism and store disclosure. If no acceptable mechanism exists, the product must present monitoring and focus guidance rather than claiming blocking.

## Development build

Native module changes require a rebuilt client:

```bash
npx eas-cli@latest build --platform android --profile development
```

On macOS, iOS can also be generated and built locally after the entitlement is provisioned:

```bash
npm run ios
```

## Remaining external validation gates

- Add Device Activity extensions if scheduled/background enforcement is required.
- Decide whether Android has a store-compliant effective restriction mechanism.
- Execute `native-app-blocking-test-plan.md` on physical devices.
- Complete Apple entitlement approval and both stores' policy review before production claims.
