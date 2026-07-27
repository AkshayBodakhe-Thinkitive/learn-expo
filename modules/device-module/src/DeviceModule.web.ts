import { registerWebModule, NativeModule } from 'expo';

import { StorageInfo, ThermalStatus } from './DeviceModule.types';

class DeviceModule extends NativeModule<{}> {
  getBatteryLevel(): number {
    return -1;
  }

  getDeviceName(): string {
    return typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown';
  }

  getManufacturer(): string {
    return 'unknown';
  }

  getTotalRAM(): number {
    const deviceMemoryGb = (navigator as any)?.deviceMemory ?? 0;
    return deviceMemoryGb * 1024 * 1024 * 1024;
  }

  getStorageInfo(): StorageInfo {
    return { totalBytes: 0, freeBytes: 0, usedBytes: 0 };
  }

  getThermals(): ThermalStatus {
    return 'unsupported';
  }
}

export default registerWebModule(DeviceModule, 'DeviceModule');
