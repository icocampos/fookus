package app.fookus.blocker

import android.app.AppOpsManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Process
import android.provider.Settings
import io.github.expo.modules.v2.ExpoModule
import io.github.expo.modules.v2.JS
import io.github.expo.modules.v2.Module
import io.github.expo.modules.v2.react.androidContext
import io.github.expo.modules.v2.react.currentActivity

@ExpoModule("FookusAppBlocker")
class FookusAppBlockerModule : Module() {
  @JS
  suspend fun getPlatformCapabilityAsync(): String = "monitor-only"

  @JS
  suspend fun getPermissionStatusAsync(): String =
    if (hasUsageAccess()) "granted" else "not-determined"

  @JS
  suspend fun requestPermissionAsync(): String {
    if (hasUsageAccess()) {
      return "granted"
    }

    openUsageAccessSettings()
    return "not-determined"
  }

  @JS
  suspend fun openPermissionSettingsAsync(): Boolean = openUsageAccessSettings()

  @JS
  suspend fun hasSelectionAsync(): Boolean = false

  @JS
  suspend fun selectApplicationsAsync(title: String, doneLabel: String): Boolean = false

  @JS
  suspend fun startRestrictionsAsync(): Boolean = false

  @JS
  suspend fun isRestrictionActiveAsync(): Boolean = false

  @JS
  suspend fun stopRestrictionsAsync(): Boolean = true

  private fun hasUsageAccess(): Boolean {
    val appOps = androidContext.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
    val mode = appOps.unsafeCheckOpNoThrow(
      AppOpsManager.OPSTR_GET_USAGE_STATS,
      Process.myUid(),
      androidContext.packageName,
    )
    return mode == AppOpsManager.MODE_ALLOWED
  }

  private fun openUsageAccessSettings(): Boolean {
    val activity = currentActivity ?: return false
    val intent = Intent(
      Settings.ACTION_USAGE_ACCESS_SETTINGS,
      Uri.parse("package:${androidContext.packageName}"),
    )
    activity.startActivity(intent)
    return true
  }
}
