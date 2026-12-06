export type AppBlockerSupport =
  | { readonly status: 'supported' }
  | { readonly status: 'unsupported'; readonly reason: string }

export type AppBlockerPermission =
  'not-determined' | 'granted' | 'denied' | 'restricted' | 'unsupported'

export interface AppSelectionToken {
  readonly opaqueValue: string
}

export interface AppBlockerService {
  checkSupport(): Promise<AppBlockerSupport>
  getPermission(): Promise<AppBlockerPermission>
  requestPermission(): Promise<AppBlockerPermission>
  selectApplications(): Promise<AppSelectionToken | null>
  startRestrictions(selection: AppSelectionToken): Promise<void>
  stopRestrictions(): Promise<void>
  isRestrictionActive(): Promise<boolean>
}

export class UnsupportedAppBlockerService implements AppBlockerService {
  public checkSupport(): Promise<AppBlockerSupport> {
    return Promise.resolve({
      status: 'unsupported',
      reason: 'Native application blocking is planned for Phase 2.',
    })
  }

  public getPermission(): Promise<AppBlockerPermission> {
    return Promise.resolve('unsupported')
  }

  public requestPermission(): Promise<AppBlockerPermission> {
    return Promise.resolve('unsupported')
  }

  public selectApplications(): Promise<AppSelectionToken | null> {
    return Promise.resolve(null)
  }

  public startRestrictions(): Promise<void> {
    return Promise.reject(
      new Error('Application blocking is unavailable on this build'),
    )
  }

  public stopRestrictions(): Promise<void> {
    return Promise.resolve()
  }

  public isRestrictionActive(): Promise<boolean> {
    return Promise.resolve(false)
  }
}
