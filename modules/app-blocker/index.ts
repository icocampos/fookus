import { requireOptionalNativeModule } from 'expo-modules-core'

export type NativeBlockerCapability =
  'full' | 'authorization-only' | 'monitor-only' | 'unavailable'

export type NativeBlockerPermission =
  'not-determined' | 'granted' | 'denied' | 'restricted' | 'unsupported'

export interface FookusAppBlockerNativeModule {
  getPlatformCapabilityAsync(): Promise<NativeBlockerCapability>
  getPermissionStatusAsync(): Promise<NativeBlockerPermission>
  requestPermissionAsync(): Promise<NativeBlockerPermission>
  openPermissionSettingsAsync(): Promise<boolean>
  hasSelectionAsync(): Promise<boolean>
  selectApplicationsAsync(title: string, doneLabel: string): Promise<boolean>
  startRestrictionsAsync(): Promise<boolean>
  isRestrictionActiveAsync(): Promise<boolean>
  stopRestrictionsAsync(): Promise<boolean>
}

export const FookusAppBlocker =
  requireOptionalNativeModule<FookusAppBlockerNativeModule>('FookusAppBlocker')
