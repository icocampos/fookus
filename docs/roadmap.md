# Product Roadmap

This roadmap separates implemented foundations from work that requires native feasibility, external accounts, production credentials, or broader device validation. Checkmarks describe repository implementation, not store approval or production deployment.

## Phase 1 — Foundation and functional prototype

### Implemented foundation

- [x] Expo SDK 58, React Native, TypeScript strict mode, npm, and development-build profiles
- [x] Expo Router, NativeWind, semantic light/dark tokens, and reusable UI primitives configured
- [x] System, light, and dark theme preference architecture with persisted selection
- [x] English, Spanish, Brazilian Portuguese, Italian, and German resources
- [x] Device-locale mapping, manual/system preference, Intl formatting, and typed i18next resources
- [x] Automated locale parity and interpolation validation
- [x] Pure timestamp-based Focus Engine for Pomodoro, Free Focus, and Deep Focus
- [x] Pause, resume, reset, finish, skip-break, early termination, and emergency-exit domain actions
- [x] Deterministic timer tests, background reconciliation, and multiple-phase traversal
- [x] Expo SQLite and Drizzle schema for all initial local tables
- [x] Versioned runtime migration and Drizzle Kit generation configuration
- [x] User-scoped active-session, finalized-session, history, deletion, settings, and statistics repositories
- [x] Transactional local outbox preparation and duplicate-finalization protection
- [x] Zustand focus orchestration, active-session recovery, and persisted preferences
- [x] TanStack Query hooks for real local history and statistics
- [x] Expo local-notification service boundary with permission, replace, and cancel behavior
- [x] Honest unsupported app-blocker adapter and future native-module boundary
- [x] Zod-validated optional public environment configuration
- [x] Supabase, RevenueCat, and AdMob interfaces without production SDK activation
- [x] Jest, ESLint, Prettier, TypeScript, Expo Doctor, and aggregate validation commands configured

### Phase 1 integration and verification gates

- [ x] Complete and manually verify every route and bottom-tab navigation path
- [ x] Wire notification scheduling and cancellation to focus-session lifecycle events
- [ x] Verify active recovery after backgrounding, screen locking, process termination, and device clock change
- [ x] Verify persisted language and theme changes after a cold restart
- [ x] Verify history deletion and all statistic boundaries with device-local time zones
- [ x] Exercise the full application on an Android emulator or device
- [ x] Exercise the full application on an iOS simulator or device from macOS or an authorized cloud build
- [ x] Verify large text, screen readers, reduced motion, touch targets, and German text expansion
- [ x] Run `npm run check` successfully on the final integrated tree

No unchecked runtime gate should be reported as passed without evidence from the relevant environment.

## Phase 2 — Native application blocking feasibility and implementation

- [x] Validate current Apple Family Controls entitlement availability and App Review requirements
- [x] Prototype the Expo Module boundary in Swift and Kotlin
- [x] Implement explicit supported, unsupported, denied, and restricted states
- [x] Add an in-app capability, permission, and emergency-stop diagnostic screen
- [x] Implement opaque iOS application selection without exposing identifiers or tokens to JavaScript
- [x] Implement start, stop, process-recovery, and status checks for iOS restrictions
- [x] Preserve emergency exit and immediate device-control recovery
- [x] Evaluate Android `UsageStatsManager`, notification access, and permitted APIs without accessibility workarounds
- [ ] Test policy compliance, battery impact, process death, reboot, and OS-version differences on physical devices (see `native-app-blocking-test-plan.md`)
- [x] Document platform limitations honestly in repository documentation

## Phase 3 — Supabase authentication and user profiles

- [x] Add Supabase client and secure session persistence
- [x] Implement email/password sign-in, registration, verification, and recovery
- [x] Implement Google and Apple sign-in with deep-link handling
- [x] Add protected navigation and explicit loading/error states
- [x] Preserve offline access for an already established local identity
- [x] Implement sign-out, account switching, and local data isolation
- [x] Implement account deletion and optional guest path required by platform review
- [x] Add profile table migration and Row Level Security policies

### Phase 3 integration and verification gates

- [ ] Correct the configured Supabase project URL and apply all remote migrations
- [ ] Verify email confirmation and password recovery links on Android and iOS
- [ ] Verify Google and Apple provider configuration and deep-link return on physical devices
- [ ] Run the profile RLS suite and prove isolation with two authenticated users
- [ ] Verify cached identity, profile switching, and active-session isolation while offline

## Phase 4 — Cloud synchronization and account data management

- [ ] Create remote tables for profiles, sessions, intervals, categories, goals, and settings
- [ ] Enable and test Row Level Security for every user-owned table
- [ ] Implement transactional outbox processing on network reconnection
- [ ] Add idempotent writes, exponential backoff, and observable failure states
- [ ] Add version-based incremental pulls and tombstone synchronization
- [ ] Define and test conflict resolution per entity
- [ ] Safely attach or migrate local guest data after authentication
- [ ] Add cross-device recovery and destructive account-data workflows
- [ ] Ensure service-role credentials never enter the mobile bundle

## Phase 5 — Advanced statistics, goals, and achievements

- [ ] Add goal creation and progress workflows
- [ ] Add calendar heatmap and richer weekly/monthly comparisons
- [ ] Add categories and focus-profile analysis
- [ ] Implement achievements using localized definitions
- [ ] Add streak edge-case coverage for travel, DST, and time-zone changes
- [ ] Measure and optimize large-history queries before adding derived caches
- [ ] Keep every statistic traceable to real persisted sessions

## Phase 6 — RevenueCat subscriptions and premium entitlements

- [ ] Configure `pro`, `default`, and `fookus_pro_monthly` in stores and RevenueCat
- [ ] Install the SDK with Expo-compatible native configuration
- [ ] Use the authenticated Supabase UUID as RevenueCat App User ID
- [ ] Implement purchase, restore, management, refresh, and error flows
- [ ] Handle pending, cancelled, expired, and offline-cache states
- [ ] Display only store-provided localized prices
- [ ] Add reusable premium gates without blocking free core functionality
- [ ] Test account switching and entitlement revocation

## Phase 7 — Google AdMob and consent management

- [ ] Install Google Mobile Ads and then-current consent SDK support
- [ ] Configure platform application IDs and development test units
- [ ] Resolve entitlement and consent before requesting an ad
- [ ] Add adaptive banners only to approved placements
- [ ] Reserve stable layout space and tolerate offline/load failures
- [ ] Implement consent withdrawal and regional privacy behavior
- [ ] Verify that Pro users and active sessions never load or display ads
- [ ] Complete store privacy disclosures and device testing

## Phase 8 — Advanced customization, ambient sounds, and widgets

- [ ] Add advanced focus profiles and scheduling
- [ ] Add licensed premium ambient audio with interruption handling
- [ ] Add custom themes while maintaining accessible contrast
- [ ] Evaluate home-screen widgets and live activity equivalents per platform
- [ ] Add additional settings without increasing active-session distraction
- [ ] Measure audio, widget, and scheduling battery impact

## Phase 9 — Performance, accessibility, and device testing

- [ ] Profile startup, rendering, SQLite queries, memory, and battery use
- [ ] Test low-memory recovery and large local histories
- [ ] Complete VoiceOver and TalkBack audits
- [ ] Complete dynamic-type, contrast, reduced-motion, and touch-target audits
- [ ] Test representative small, large, tablet, and low-end devices
- [ ] Test supported Android and iOS versions and upgrade paths
- [ ] Add Maestro flows for timer, completion, language, theme, and history
- [ ] Resolve crash, ANR, and performance regressions before release preparation

## Phase 10 — App Store and Google Play preparation

- [ ] Finalize icons, screenshots, localized metadata, and support URLs
- [ ] Complete privacy policy, terms, data-safety, and nutrition-label disclosures
- [ ] Complete Apple entitlement and Google permission review documentation
- [ ] Validate subscriptions, restore flows, consent, and review accounts
- [ ] Run release builds and internal distribution testing with explicit authorization
- [ ] Complete security, dependency, accessibility, and privacy reviews
- [ ] Prepare staged rollout, monitoring, rollback, and support procedures
- [ ] Submit only after explicit authorization; do not automate production release from ordinary CI
