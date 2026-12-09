import DeviceActivity
import ExpoModulesCore
import FamilyControls
import ManagedSettings
import SwiftUI
import UIKit

private let selectionKey = "fookus.family-activity-selection"
private let restrictionActiveKey = "fookus.restriction-active"
private let appGroupName = "group.app.fookus.mobile"

@available(iOS 16.0, *)
private struct FookusFamilyActivityPicker: View {
  @State var selection: FamilyActivitySelection
  let title: String
  let doneLabel: String
  let onDone: (FamilyActivitySelection) -> Void

  var body: some View {
    NavigationStack {
      FamilyActivityPicker(selection: $selection)
        .navigationTitle(title)
        .toolbar {
          ToolbarItem(placement: .confirmationAction) {
            Button(doneLabel) { onDone(selection) }
          }
        }
    }
  }
}

@ExpoModule("FookusAppBlocker")
public class FookusAppBlockerModule: Module {
  private let settingsStore = ManagedSettingsStore(named: .init("fookus-focus"))

  private var sharedDefaults: UserDefaults? {
    UserDefaults(suiteName: appGroupName)
  }

  @JS
  func getPlatformCapabilityAsync() async -> String {
    "full"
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
  func hasSelectionAsync() async -> Bool {
    loadSelection() != nil
  }

  @JS
  @MainActor
  func selectApplicationsAsync(_ title: String, _ doneLabel: String) async -> Bool {
    guard permissionStatus() == "granted", let presenter = topViewController() else {
      return false
    }

    let initialSelection = loadSelection() ?? FamilyActivitySelection()
    return await withCheckedContinuation { continuation in
      var didFinish = false
      let picker = FookusFamilyActivityPicker(
        selection: initialSelection,
        title: title,
        doneLabel: doneLabel
      ) { [weak self, weak presenter] selection in
        guard !didFinish else { return }
        didFinish = true
        let saved = self?.saveSelection(selection) ?? false
        presenter?.dismiss(animated: true) {
          continuation.resume(returning: saved)
        }
      }
      let controller = UIHostingController(rootView: picker)
      controller.modalPresentationStyle = .formSheet
      controller.isModalInPresentation = true
      presenter.present(controller, animated: true)
    }
  }

  @JS
  @MainActor
  func startRestrictionsAsync() async -> Bool {
    guard permissionStatus() == "granted", let selection = loadSelection() else {
      return false
    }

    guard !selection.applicationTokens.isEmpty ||
      !selection.categoryTokens.isEmpty ||
      !selection.webDomainTokens.isEmpty else {
      return false
    }

    settingsStore.shield.applications = selection.applicationTokens.isEmpty
      ? nil
      : selection.applicationTokens
    settingsStore.shield.applicationCategories = selection.categoryTokens.isEmpty
      ? nil
      : .specific(selection.categoryTokens)
    settingsStore.shield.webDomains = selection.webDomainTokens.isEmpty
      ? nil
      : selection.webDomainTokens
    sharedDefaults?.set(true, forKey: restrictionActiveKey)
    return true
  }

  @JS
  @MainActor
  func isRestrictionActiveAsync() async -> Bool {
    let hasAppliedShield = settingsStore.shield.applications != nil ||
      settingsStore.shield.applicationCategories != nil ||
      settingsStore.shield.webDomains != nil
    return permissionStatus() == "granted" &&
      (sharedDefaults?.bool(forKey: restrictionActiveKey) ?? false) &&
      hasAppliedShield
  }

  @JS
  func stopRestrictionsAsync() async -> Bool {
    settingsStore.clearAllSettings()
    sharedDefaults?.set(false, forKey: restrictionActiveKey)
    return true
  }

  private func loadSelection() -> FamilyActivitySelection? {
    guard let data = sharedDefaults?.data(forKey: selectionKey) else { return nil }
    return try? PropertyListDecoder().decode(FamilyActivitySelection.self, from: data)
  }

  private func saveSelection(_ selection: FamilyActivitySelection) -> Bool {
    guard !selection.applicationTokens.isEmpty ||
      !selection.categoryTokens.isEmpty ||
      !selection.webDomainTokens.isEmpty else {
      sharedDefaults?.removeObject(forKey: selectionKey)
      return false
    }
    guard let data = try? PropertyListEncoder().encode(selection) else { return false }
    sharedDefaults?.set(data, forKey: selectionKey)
    return sharedDefaults?.data(forKey: selectionKey) != nil
  }

  @MainActor
  private func topViewController() -> UIViewController? {
    let root = UIApplication.shared.connectedScenes
      .compactMap { $0 as? UIWindowScene }
      .flatMap(\.windows)
      .first(where: \.isKeyWindow)?
      .rootViewController
    var top = root
    while let presented = top?.presentedViewController { top = presented }
    return top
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
