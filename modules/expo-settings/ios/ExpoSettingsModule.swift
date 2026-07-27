import ExpoModulesCore
import Network

public class ExpoSettingsModule: Module {
  private let monitor = NWPathMonitor()
  private let monitorQueue = DispatchQueue(label: "expo.modules.settings.connectivity")
  private var lastPath: NWPath?

  public func definition() -> ModuleDefinition {
    Name("ExpoSettings")

    Events("onConnectivityChanged")

    Function("isConnected") {
      (self.lastPath ?? self.monitor.currentPath).status == .satisfied
    }

    OnStartObserving {
      self.monitor.pathUpdateHandler = { path in
        self.lastPath = path
        self.sendEvent("onConnectivityChanged", ["isConnected": path.status == .satisfied])
      }
      self.monitor.start(queue: self.monitorQueue)
    }

    OnStopObserving {
      self.monitor.cancel()
    }

    OnDestroy {
      self.monitor.cancel()
    }
  }
}
