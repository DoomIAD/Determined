import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import * as Network from "expo-network";
import { syncPendingWorkoutsToCloud } from "@/api/syncBackend";

export default function NetworkBanner() {
  // tracks the current online/offline state of the device
  const [isOnline, setIsOnline] = useState<boolean>(true);

  // previous state
  const previous = useRef<boolean | null>(null);

  //    check the network state and set up a listener for changes
  useEffect(() => {
    let mounted = true;

    // handle checking the network state and updating the state accordingly
    const handleState = (state: Network.NetworkState) => {
      if (!mounted) return;

      //   determine if online
      const online =
        state.isConnected === true && state.isInternetReachable !== false;

      // CHANGED: Fixed the early return bug. We only want to return if the state 
      // hasn't changed AND it's not the very first check (where previous.current is null).
      if (previous.current !== null && previous.current === online) return; 

      // check if switch from offline to online
      const wasOffline = previous.current === false;
      previous.current = online;
      setIsOnline(online);

      console.log("[NETWORK] raw state:", JSON.stringify(state));
      console.log("[NETWORK CHANGED]:", online ? " ONLINE" : " OFFLINE");

      // restricted sync trigger strictly to when the connection changes from offline to online
      if (wasOffline && online) {
        console.log("Connection restored! Triggering background sync...");
        syncPendingWorkoutsToCloud().catch(console.error);
      }
    };

    // check network state and pass to handleState func to check for changes
    const poll = () =>
      Network.getNetworkStateAsync().then(handleState).catch(console.error);

    // and run it immediately to get the initial state
    poll(); 

    // set up a listener for network state changes
    const subscription = Network.addNetworkStateListener(handleState);

    // set interval of checking
    const interval = setInterval(poll, 2000);

    // cleanup function to remove the listener and clear the interval when the component unmounts
    return () => {
      mounted = false;
      subscription.remove();
      clearInterval(interval);
    };
  }, []);

  if (isOnline) return null;

  return (
    <View style={styles.banner}>
      <Text style={styles.bannerText}>Offline Mode</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: "#E53E3E",
    paddingVertical: 6,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
  },
  bannerText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
});