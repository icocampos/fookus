import {
  type AdvertisementEligibility,
  canDisplayAdvertisement,
} from '../types'

const eligibleState: AdvertisementEligibility = {
  entitlementResolved: true,
  isPro: false,
  consentGranted: true,
  sessionActive: false,
}

describe('advertisement visibility', () => {
  it('allows ads only after entitlement and consent are resolved for an idle free user', () => {
    expect(canDisplayAdvertisement(eligibleState)).toBe(true)
  })

  it.each([
    ['entitlement is unresolved', { entitlementResolved: false }],
    ['the user has Pro', { isPro: true }],
    ['consent is missing or withdrawn', { consentGranted: false }],
    ['a focus session is active', { sessionActive: true }],
  ] as const)('hides ads when %s', (_reason, override) => {
    expect(
      canDisplayAdvertisement({
        ...eligibleState,
        ...override,
      }),
    ).toBe(false)
  })

  it('never becomes eligible merely because another gate passes', () => {
    for (const entitlementResolved of [false, true]) {
      for (const isPro of [false, true]) {
        for (const consentGranted of [false, true]) {
          for (const sessionActive of [false, true]) {
            const eligibility: AdvertisementEligibility = {
              entitlementResolved,
              isPro,
              consentGranted,
              sessionActive,
            }
            const expected =
              entitlementResolved && !isPro && consentGranted && !sessionActive

            expect(canDisplayAdvertisement(eligibility)).toBe(expected)
          }
        }
      }
    }
  })
})
