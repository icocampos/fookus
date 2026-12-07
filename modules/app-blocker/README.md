# App blocker native module

This directory contains the Phase 2 local Expo Module prototype.

- iOS will evaluate `FamilyControls`, `ManagedSettings`, `DeviceActivity`, and the required Apple entitlement.
- Android will evaluate `UsageStatsManager`, notification access, and permitted platform APIs.
- Platform application identifiers must remain opaque outside native code.
- Unsupported and denied states must be explicit; the app must never simulate successful blocking.
- Emergency access and device control must always remain available.

Current prototype status:

- Expo Go loads the TypeScript fallback and reports that a development build is required.
- Android can inspect and request Usage Access, but truthfully reports `monitor-only`; UsageStatsManager cannot block apps by itself.
- iOS can inspect/request Family Controls authorization and clear Managed Settings, but reports `authorization-only` until opaque application selection is implemented.
- No Accessibility Service, fake success state, package identifier exposure, or irreversible restriction is used.

See `docs/native-app-blocking.md` for entitlement and policy requirements.
