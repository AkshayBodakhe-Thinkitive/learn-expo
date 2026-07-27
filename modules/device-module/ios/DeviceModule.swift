import ExpoModulesCore
import UIKit

public class DeviceModule: Module {
  public func definition() -> ModuleDefinition {
    Name("DeviceModule")

    Function("getBatteryLevel") { () -> Int in
      UIDevice.current.isBatteryMonitoringEnabled = true
      let level = UIDevice.current.batteryLevel
      return level < 0 ? -1 : Int(level * 100)
    }

    Function("getDeviceName") { () -> String in
      UIDevice.current.name
    }

    Function("getManufacturer") { () -> String in
      "Apple"
    }

    Function("getTotalRAM") { () -> Double in
      Double(ProcessInfo.processInfo.physicalMemory)
    }

    Function("getStorageInfo") { () -> [String: Double] in
      let fileManager = FileManager.default
      let homeUrl = URL(fileURLWithPath: NSHomeDirectory())

      guard
        let values = try? homeUrl.resourceValues(forKeys: [
          .volumeTotalCapacityKey,
          .volumeAvailableCapacityForImportantUsageKey
        ]),
        let totalBytes = values.volumeTotalCapacity,
        let freeBytes = values.volumeAvailableCapacityForImportantUsage
      else {
        return ["totalBytes": 0, "freeBytes": 0, "usedBytes": 0]
      }

      let total = Double(totalBytes)
      let free = Double(freeBytes)
      return ["totalBytes": total, "freeBytes": free, "usedBytes": total - free]
    }

    Function("getThermals") { () -> String in
      switch ProcessInfo.processInfo.thermalState {
      case .nominal:
        return "none"
      case .fair:
        return "light"
      case .serious:
        return "severe"
      case .critical:
        return "critical"
      @unknown default:
        return "unknown"
      }
    }
  }
}
