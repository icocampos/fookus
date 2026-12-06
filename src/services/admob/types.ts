export interface AdvertisementEligibility {
  readonly entitlementResolved: boolean
  readonly isPro: boolean
  readonly consentGranted: boolean
  readonly sessionActive: boolean
}

export const canDisplayAdvertisement = (
  eligibility: AdvertisementEligibility,
): boolean =>
  eligibility.entitlementResolved &&
  !eligibility.isPro &&
  eligibility.consentGranted &&
  !eligibility.sessionActive
