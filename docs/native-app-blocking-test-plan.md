# Native application blocking test plan

This gate requires physical-device evidence. A simulator, unit test, or successful build is not enough to mark it complete.

## Prerequisites

- Apple has enabled the Family Controls capability for the test bundle and provisioning profile.
- The iOS development build includes `com.apple.developer.family-controls` and the `group.app.fookus.mobile` App Group.
- Android testing uses the same signed package and store policy configuration intended for distribution.
- Record the app version, build number, device model, OS version, date, and tester for every run.

## iOS matrix

Run on the oldest and newest supported iOS versions and on at least two physical device generations.

1. Deny Family Controls authorization and verify Fookus reports denial without claiming restrictions.
2. Grant authorization, choose apps/categories/web domains, restart Fookus, and verify the opaque selection remains available.
3. Start Deep Focus and verify every selected target is shielded while unselected targets remain usable.
4. End normally, end early, and use Emergency Exit; verify shields clear immediately for each path.
5. During Deep Focus, background Fookus, lock the screen, terminate the process, and relaunch it; verify the active session and shields recover.
6. Reboot during Deep Focus. Record whether shields remain effective and whether reopening Fookus restores them.
7. Revoke authorization in Settings during Deep Focus; verify status becomes denied and Emergency Exit remains safe.
8. Change the selection and verify removed targets are no longer shielded on the next Deep Focus session.
9. Measure battery use for a representative 60-minute session against a timer-only baseline.

## Android matrix

Run on the minimum supported API, a current API, and at least two manufacturers with different background-management behavior.

1. Deny and grant Usage Access; verify state refresh after returning from system settings.
2. Confirm the UI says monitoring-only and never claims applications are blocked.
3. Verify start, process death, reboot, permission revocation, and Emergency Exit never trap the user or interfere with other applications.
4. Measure battery use for a representative 60-minute session against a timer-only baseline.

## Policy gate

- Obtain Apple Family Controls distribution entitlement approval for the app and every future Screen Time extension.
- Review the final App Store metadata and privacy disclosures against the Family Controls terms.
- Confirm the Google Play declaration and disclosures match monitoring-only behavior.
- Do not add Accessibility Service, overlay traps, launcher replacement, or device-admin workarounds.

Keep evidence with the release record. Only then mark the final Phase 2 device-validation item complete.
