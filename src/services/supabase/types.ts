export type AuthAvailability = 'disabled' | 'available' | 'offline'

export interface AuthSessionSummary {
  readonly userId: string
  readonly email: string | null
}

export interface AuthenticationService {
  getAvailability(): AuthAvailability
  getSession(): Promise<AuthSessionSummary | null>
  signOut(): Promise<void>
}
