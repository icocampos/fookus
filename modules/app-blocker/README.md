# App blocker native module

This directory reserves the boundary for the Phase 2 Expo Module implementation.

- iOS will evaluate `FamilyControls`, `ManagedSettings`, `DeviceActivity`, and the required Apple entitlement.
- Android will evaluate `UsageStatsManager`, notification access, and permitted platform APIs.
- Platform application identifiers must remain opaque outside native code.
- Unsupported and denied states must be explicit; the app must never simulate successful blocking.
- Emergency access and device control must always remain available.

No native restriction code is included in Phase 1.
