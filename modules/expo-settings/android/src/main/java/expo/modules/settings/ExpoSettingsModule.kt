package expo.modules.settings

import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ExpoSettingsModule : Module() {
  private val connectivityManager
    get() = appContext.reactContext!!.getSystemService(android.content.Context.CONNECTIVITY_SERVICE) as ConnectivityManager

  private var networkCallback: ConnectivityManager.NetworkCallback? = null

  override fun definition() = ModuleDefinition {
    Name("ExpoSettings")

    Events("onConnectivityChanged")

    Function("isConnected") {
      isCurrentlyConnected()
    }

    OnStartObserving {
      val callback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) {
          sendEvent("onConnectivityChanged", mapOf("isConnected" to true))
        }

        override fun onLost(network: Network) {
          sendEvent("onConnectivityChanged", mapOf("isConnected" to isCurrentlyConnected()))
        }

        override fun onCapabilitiesChanged(
          network: Network,
          capabilities: NetworkCapabilities
        ) {
          val hasInternet = capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) &&
            capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
          sendEvent("onConnectivityChanged", mapOf("isConnected" to hasInternet))
        }
      }

      networkCallback = callback
      connectivityManager.registerNetworkCallback(NetworkRequest.Builder().build(), callback)
    }

    OnStopObserving {
      networkCallback?.let { connectivityManager.unregisterNetworkCallback(it) }
      networkCallback = null
    }

    OnDestroy {
      networkCallback?.let { connectivityManager.unregisterNetworkCallback(it) }
      networkCallback = null
    }
  }

  private fun isCurrentlyConnected(): Boolean {
    val network = connectivityManager.activeNetwork ?: return false
    val capabilities = connectivityManager.getNetworkCapabilities(network) ?: return false
    return capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) &&
      capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
  }
}
