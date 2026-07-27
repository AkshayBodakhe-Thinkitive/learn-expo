import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import ExpoSettingsModule from "../../modules/expo-settings/src/ExpoSettingsModule";
import DeviceModule from "../../modules/device-module/src/DeviceModule";

export default function Index() {
  const [isConnected, setIsConnected] = useState(() =>
    ExpoSettingsModule.isConnected(),
  );

  const [deviceInfo, setDeviceInfo] = useState(() => ({
    batteryLevel: DeviceModule.getBatteryLevel(),
    deviceName: DeviceModule.getDeviceName(),
    manufacturer: DeviceModule.getManufacturer(),
    totalRAM: DeviceModule.getTotalRAM(),
    storageInfo: DeviceModule.getStorageInfo(),
    thermals: DeviceModule.getThermals(),
  }));

  useEffect(() => {
    const subscription = ExpoSettingsModule.addListener(
      "onConnectivityChanged",
      (event) => setIsConnected(event.isConnected),
    );
    return () => subscription.remove();
  }, []);

  const gb = (bytes: number) => (bytes / 1024 ** 3).toFixed(2);

  return (
    <View style={styles.container}>
      <Text>Edit src/app/index.tsx to edit this screen.</Text>
      <Text style={{ color: "black" }}>
        Network: {isConnected ? "Connected" : "Disconnected"}
      </Text>
      <Text style={{ color: "black" }}>
        Battery: {deviceInfo.batteryLevel}%
      </Text>
      <Text style={{ color: "black" }}>Device: {deviceInfo.deviceName}</Text>
      <Text style={{ color: "black" }}>
        Manufacturer: {deviceInfo.manufacturer}
      </Text>
      <Text style={{ color: "black" }}>
        RAM: {gb(deviceInfo.totalRAM)} GB
      </Text>
      <Text style={{ color: "black" }}>
        Storage: {gb(deviceInfo.storageInfo.freeBytes)} GB free /{" "}
        {gb(deviceInfo.storageInfo.totalBytes)} GB total
      </Text>
      <Text style={{ color: "black" }}>Thermals: {deviceInfo.thermals}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
