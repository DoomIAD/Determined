import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import * as Network from "expo-network";

export default function NetworkBanner() {
    const [isConnected, setIsConnected] = useState<boolean | null>(true);

    useEffect(() => {
        // check connection state
        Network.getNetworkStateAsync().then((state) => {
            setIsConnected(state.isConnected ?? true);
        });

        // listen for any changes
        const subscription = Network.addNetworkStateListener((state) => {
            setIsConnected(state.isConnected ?? true);
        });

        return () => {
            subscription.remove();
        };
    }, []);

    if (isConnected !== false) {
        return null;
    }

    // if not connected display an offline banner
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