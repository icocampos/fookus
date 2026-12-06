export type EntitlementStatus =
  'unavailable' | 'loading' | 'free' | 'pro' | 'error'

export interface SubscriptionSummary {
  readonly status: EntitlementStatus
  readonly localizedMonthlyPrice: string | null
  readonly expirationDate: string | null
}

export interface SubscriptionService {
  getSubscription(): Promise<SubscriptionSummary>
  purchaseMonthly(): Promise<SubscriptionSummary>
  restorePurchases(): Promise<SubscriptionSummary>
}
