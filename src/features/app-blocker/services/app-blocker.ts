import { FookusAppBlocker } from '../../../../modules/app-blocker'

export type AppBlockerSupport =
  | { readonly status: 'supported' }
  | {
      readonly status: 'limited' | 'unsupported'
      readonly reason:
        | 'development-build-required'
        | 'authorization-only'
        | 'monitor-only'
        | 'platform-unavailable'
    }

export type AppBlockerPermission =
  'not-determined' | 'granted' | 'denied' | 'restricted' | 'unsupported'

export interface AppBlockerService {
  checkSupport(): Promise<AppBlockerSupport>
  getPermission(): Promise<AppBlockerPermission>
  requestPermission(): Promise<AppBlockerPermission>
  openPermissionSettings(): Promise<boolean>
  hasSelection(): Promise<boolean>
  selectApplications(title: string, doneLabel: string): Promise<boolean>
  startRestrictions(): Promise<boolean>
  stopRestrictions(): Promise<void>
  isRestrictionActive(): Promise<boolean>
}

export class UnsupportedAppBlockerService implements AppBlockerService {
  public checkSupport(): Promise<AppBlockerSupport> {
    return Promise.resolve({
      status: 'unsupported',
      reason: 'development-build-required',
    })
  }

  public getPermission(): Promise<AppBlockerPermission> {
    return Promise.resolve('unsupported')
  }

  public requestPermission(): Promise<AppBlockerPermission> {
    return Promise.resolve('unsupported')
  }

  public openPermissionSettings(): Promise<boolean> {
    return Promise.resolve(false)
  }

  public hasSelection(): Promise<boolean> {
    return Promise.resolve(false)
  }

  public selectApplications(): Promise<boolean> {
    return Promise.resolve(false)
  }

  public startRestrictions(): Promise<boolean> {
    return Promise.resolve(false)
  }

  public stopRestrictions(): Promise<void> {
    return Promise.resolve()
  }

  public isRestrictionActive(): Promise<boolean> {
    return Promise.resolve(false)
  }
}

export class NativeAppBlockerService implements AppBlockerService {
  public async checkSupport(): Promise<AppBlockerSupport> {
    if (!FookusAppBlocker) {
      return {
        status: 'unsupported',
        reason: 'development-build-required',
      }
    }

    const capability = await FookusAppBlocker.getPlatformCapabilityAsync()

    if (capability === 'full') return { status: 'supported' }
    if (capability === 'authorization-only') {
      return { status: 'limited', reason: 'authorization-only' }
    }
    if (capability === 'monitor-only') {
      return { status: 'limited', reason: 'monitor-only' }
    }

    return { status: 'unsupported', reason: 'platform-unavailable' }
  }

  public async getPermission(): Promise<AppBlockerPermission> {
    return FookusAppBlocker
      ? FookusAppBlocker.getPermissionStatusAsync()
      : 'unsupported'
  }

  public async requestPermission(): Promise<AppBlockerPermission> {
    return FookusAppBlocker
      ? FookusAppBlocker.requestPermissionAsync()
      : 'unsupported'
  }

  public async openPermissionSettings(): Promise<boolean> {
    return FookusAppBlocker
      ? FookusAppBlocker.openPermissionSettingsAsync()
      : false
  }

  public async hasSelection(): Promise<boolean> {
    return FookusAppBlocker ? FookusAppBlocker.hasSelectionAsync() : false
  }

  public async selectApplications(
    title: string,
    doneLabel: string,
  ): Promise<boolean> {
    return FookusAppBlocker
      ? FookusAppBlocker.selectApplicationsAsync(title, doneLabel)
      : false
  }

  public async startRestrictions(): Promise<boolean> {
    return FookusAppBlocker ? FookusAppBlocker.startRestrictionsAsync() : false
  }

  public async stopRestrictions(): Promise<void> {
    await FookusAppBlocker?.stopRestrictionsAsync()
  }

  public async isRestrictionActive(): Promise<boolean> {
    return FookusAppBlocker
      ? FookusAppBlocker.isRestrictionActiveAsync()
      : false
  }
}

export const appBlockerService: AppBlockerService = FookusAppBlocker
  ? new NativeAppBlockerService()
  : new UnsupportedAppBlockerService()
