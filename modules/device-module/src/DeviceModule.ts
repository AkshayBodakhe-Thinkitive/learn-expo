import { NativeModule, requireNativeModule } from 'expo';

import { StorageInfo, ThermalStatus } from './DeviceModule.types';

declare class DeviceModule extends NativeModule<{}> {
  getBatteryLevel(): number;
  getDeviceName(): string;
  getManufacturer(): string;
  getTotalRAM(): number;
  getStorageInfo(): StorageInfo;
  getThermals(): ThermalStatus;
}

export default requireNativeModule<DeviceModule>('DeviceModule');
