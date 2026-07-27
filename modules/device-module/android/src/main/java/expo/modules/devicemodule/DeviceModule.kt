package expo.modules.devicemodule

import android.app.ActivityManager
import android.content.Context
import android.os.BatteryManager
import android.os.Build
import android.os.PowerManager
import android.os.StatFs
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class DeviceModule : Module() {
  private val context
    get() = appContext.reactContext!!

  override fun definition() = ModuleDefinition {
    Name("DeviceModule")

    Function("getBatteryLevel") {
      val batteryManager = context.getSystemService(Context.BATTERY_SERVICE) as BatteryManager
      batteryManager.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
    }

    Function("getDeviceName") {
      Build.MODEL
    }

    Function("getManufacturer") {
      Build.MANUFACTURER
    }

    Function("getTotalRAM") {
      val activityManager = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
      val memoryInfo = ActivityManager.MemoryInfo()
      activityManager.getMemoryInfo(memoryInfo)
      memoryInfo.totalMem
    }

    Function("getStorageInfo") {
      val stat = StatFs(context.filesDir.path)
      val totalBytes = stat.totalBytes
      val freeBytes = stat.freeBytes
      mapOf(
        "totalBytes" to totalBytes,
        "freeBytes" to freeBytes,
        "usedBytes" to (totalBytes - freeBytes)
      )
    }

    Function("getThermals") {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        val powerManager = context.getSystemService(Context.POWER_SERVICE) as PowerManager
        thermalStatusToString(powerManager.currentThermalStatus)
      } else {
        "unsupported"
      }
    }
  }

  private fun thermalStatusToString(status: Int): String = when (status) {
    PowerManager.THERMAL_STATUS_NONE -> "none"
    PowerManager.THERMAL_STATUS_LIGHT -> "light"
    PowerManager.THERMAL_STATUS_MODERATE -> "moderate"
    PowerManager.THERMAL_STATUS_SEVERE -> "severe"
    PowerManager.THERMAL_STATUS_CRITICAL -> "critical"
    PowerManager.THERMAL_STATUS_EMERGENCY -> "emergency"
    PowerManager.THERMAL_STATUS_SHUTDOWN -> "shutdown"
    else -> "unknown"
  }
}
