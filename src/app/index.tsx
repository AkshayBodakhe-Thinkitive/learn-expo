import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import ExpoSettingsModule from "../../modules/expo-settings/src/ExpoSettingsModule";

export default function Index() {
  const [isConnected, setIsConnected] = useState(() =>
    ExpoSettingsModule.isConnected(),
  );

  useEffect(() => {
    const subscription = ExpoSettingsModule.addListener(
      "onConnectivityChanged",
      (event) => setIsConnected(event.isConnected),
    );
    return () => subscription.remove();
  }, []);

  return (
    <View style={styles.container}>
      <Text>Edit src/app/index.tsx to edit this screen.</Text>
      <Text style={{ color: "black" }}>
        Network: {isConnected ? "Connected" : "Disconnected"}
      </Text>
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
