# Native application blocking feasibility

## Status

Phase 2 now includes a local Expo Module prototype for Android and iOS. It establishes the native boundary, permission checks, permission entry points, restriction status, and emergency stop behavior. The app exposes these states under Settings > App blocking, including a manual status refresh and immediate restriction cleanup. Session completion, cancellation, and recovery without an active session also perform best-effort cleanup. It does not claim that full application selection or blocking is complete.

## iOS

The supported Apple path uses Family Controls, Managed Settings, Device Activity, and privacy-preserving application tokens.

- A development build is required; Expo Go cannot contain the custom module.
- The Family Controls capability must be enabled before requesting authorization.
- Distribution requires registering the app and any Screen Time extensions for the Family Controls entitlement.
- The current module reports `authorization-only` because the SwiftUI `FamilyActivityPicker`, opaque token persistence, and shield lifecycle are not implemented yet.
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

## Remaining implementation gates

- Implement the iOS FamilyActivityPicker as a native Expo view.
- Persist only opaque Family Controls tokens in an App Group container.
- Apply and restore Managed Settings shields around Deep Focus sessions.
- Add Device Activity extensions if scheduled/background enforcement is required.
- Decide whether Android has a store-compliant effective restriction mechanism.
- Test process death, reboot, authorization revocation, emergency exit, and OS upgrades on physical devices.
- Complete Apple entitlement approval and both stores' policy review before production claims.
