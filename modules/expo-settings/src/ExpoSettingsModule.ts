import { NativeModule, requireNativeModule } from 'expo';

import { ExpoSettingsModuleEvents } from './ExpoSettings.types';

declare class ExpoSettingsModule extends NativeModule<ExpoSettingsModuleEvents> {
  isConnected(): boolean;
}

export default requireNativeModule<ExpoSettingsModule>('ExpoSettings');
