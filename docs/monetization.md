# Monetization Architecture

## Current status

Monetization is deliberately disabled in Phase 1.

The repository contains TypeScript boundaries for subscription status and advertisement eligibility, plus optional environment placeholders. It does not install or initialize RevenueCat, Google Mobile Ads, or Google UMP SDKs. No purchase, restore, entitlement, advertisement, or consent flow should be presented as functional.

This allows the local focus experience to be developed and tested without commercial accounts or credentials.

## Plans

The planned Free plan includes unlimited Pomodoro and Free Focus sessions, Deep Focus, supported basic blocking, local history, basic statistics, offline behavior, and advertisements.

The planned Pro Monthly plan adds ad-free use, advanced statistics and focus profiles, custom themes, premium ambient sounds, advanced scheduling, and additional customization.

Commercial target prices are planning inputs only. Application UI must always use the localized product price returned by the platform store through RevenueCat. Currency symbols and numeric prices must never be hardcoded.

## RevenueCat boundary

Phase 6 will install and configure `react-native-purchases`. Planned identifiers are:

- entitlement: `pro`
- offering: `default`
- product: `fookus_pro_monthly`

RevenueCat must remain the source of truth for premium access. A local cache may support temporary offline rendering, but a locally stored boolean must never create permanent entitlement.

The `SubscriptionService` boundary already models:

- unavailable, loading, free, pro, and error states;
- localized monthly price;
- expiration date;
- purchase and restore operations.

Phase 6 must also handle pending transactions, cancellation, expiration, account switching, entitlement refresh, offline cache expiry, store-management links, and platform-specific errors. The authenticated Supabase UUID will become the RevenueCat App User ID after authentication exists.

## Advertisement boundary

Phase 7 will install and configure `react-native-google-mobile-ads` and consent management. `canDisplayAdvertisement` currently requires all of the following:

- entitlement status has resolved;
- the user is not Pro;
- consent has been granted;
- no focus session is active.

Permitted initial banner placements are:

- Focus home while no session is active
- Statistics
- History
- Session completion

Advertisements are forbidden in:

- authentication and onboarding
- active focus sessions and breaks
- settings and purchase screens
- lock-screen experiences
- emergency-exit flows

Initial development must use Google's test ad units. Ads must reserve layout space to avoid shifts, fail without blocking core functionality, and never be required to begin an offline session. Interstitial ads are out of scope for the initial release.

## Consent and privacy

Advertisement loading must wait for both entitlement resolution and the applicable consent decision. Phase 7 must implement Google UMP or the then-current supported consent flow, including withdrawal and regional privacy requirements.

Collect only data required for the enabled service. Keep blocked application identifiers and device-specific restriction data local whenever possible. Do not add advertising identifiers, purchase secrets, or user data to logs.

## Configuration rules

Only public mobile SDK keys and IDs belong in the Expo public environment:

- RevenueCat public iOS and Android API keys
- AdMob iOS and Android application IDs
- AdMob iOS and Android banner unit IDs

Production IDs must be configured per build environment and must not be substituted silently when missing. Missing configuration means `unavailable`, not mock premium access or a fake successful advertisement.

Server secrets, webhook signing secrets, store credentials, and service-account files must never be bundled in the application.

## Test expectations

Before enabling monetization, add automated coverage for:

- free, Pro, loading, unavailable, and stale offline entitlement states;
- purchase success, cancellation, pending, and failure;
- restore behavior and account switching;
- localized store prices;
- ad visibility at every allowed and forbidden placement;
- consent granted, denied, unknown, and withdrawn;
- ad-load failure with uninterrupted local focus behavior.
