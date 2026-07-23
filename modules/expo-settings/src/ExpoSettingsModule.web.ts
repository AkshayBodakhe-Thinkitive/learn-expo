import { registerWebModule, NativeModule } from 'expo';

import { ExpoSettingsModuleEvents } from './ExpoSettings.types';

class ExpoSettingsModule extends NativeModule<ExpoSettingsModuleEvents> {
  isConnected(): boolean {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  private handleOnline = () => this.emit('onConnectivityChanged', { isConnected: true });
  private handleOffline = () => this.emit('onConnectivityChanged', { isConnected: false });

  startObserving() {
    window.addEventListener('online', this.handleOnline);
    window.addEventListener('offline', this.handleOffline);
  }

  stopObserving() {
    window.removeEventListener('online', this.handleOnline);
    window.removeEventListener('offline', this.handleOffline);
  }
}

export default registerWebModule(ExpoSettingsModule, 'ExpoSettingsModule');
