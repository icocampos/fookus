import DeviceActivity
import ExpoModulesCore
import FamilyControls
import ManagedSettings

@ExpoModule("FookusAppBlocker")
public class FookusAppBlockerModule: Module {
  private let settingsStore = ManagedSettingsStore(named: .init("fookus-focus"))

  @JS
  func getPlatformCapabilityAsync() async -> String {
    "authorization-only"
  }

  @JS
  @MainActor
  func getPermissionStatusAsync() async -> String {
    permissionStatus()
  }

  @JS
  @MainActor
  func requestPermissionAsync() async -> String {
    do {
      try await AuthorizationCenter.shared.requestAuthorization(for: .individual)
      return permissionStatus()
    } catch {
      return permissionStatus() == "not-determined" ? "denied" : permissionStatus()
    }
  }

  @JS
  func openPermissionSettingsAsync() async -> Bool {
    false
  }

  @JS
  func isRestrictionActiveAsync() async -> Bool {
    UserDefaults.standard.bool(forKey: "fookus.restriction-active")
  }

  @JS
  func stopRestrictionsAsync() async -> Bool {
    settingsStore.clearAllSettings()
    UserDefaults.standard.set(false, forKey: "fookus.restriction-active")
    return true
  }

  @MainActor
  private func permissionStatus() -> String {
    switch AuthorizationCenter.shared.authorizationStatus {
    case .notDetermined:
      return "not-determined"
    case .denied:
      return "denied"
    case .approved:
      return "granted"
    @unknown default:
      return "restricted"
    }
  }
}
