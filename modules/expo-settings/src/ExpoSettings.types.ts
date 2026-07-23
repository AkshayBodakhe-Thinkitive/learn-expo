export type ConnectivityChangedEvent = {
  isConnected: boolean;
};

export type ExpoSettingsModuleEvents = {
  onConnectivityChanged(event: ConnectivityChangedEvent): void;
};
