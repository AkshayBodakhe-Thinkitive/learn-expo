export type StorageInfo = {
  totalBytes: number;
  freeBytes: number;
  usedBytes: number;
};

export type ThermalStatus =
  | 'none'
  | 'light'
  | 'moderate'
  | 'severe'
  | 'critical'
  | 'emergency'
  | 'shutdown'
  | 'unsupported'
  | 'unknown';
