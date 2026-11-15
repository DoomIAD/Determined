import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import * as SecureStore from "expo-secure-store";

import type { UserResponse } from "../api/users";
import { downloadUserDataToLocalDb } from "../api/syncBackend";
import { useUser } from "../context/UserContext";

const SESSION_TOKEN_KEY = "fitness_session_token";
const API_URL = process.env.EXPO_PUBLIC_API_URL;

type Destination = "/login" | "/home" | null;

export default function Index() {
  const { setUser } = useUser();
  const [destination, setDestination] = useState<Destination>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        setError(null);
        if (!API_URL) {
          throw new Error("EXPO_PUBLIC_API_URL is not configured.");
        }

        const token = await SecureStore.getItemAsync(SESSION_TOKEN_KEY);
        if (!active) return;

        if (!token) {
          setUser(null);
          setDestination("/login");
          return;
        }

        const response = await fetch(`${API_URL}/api/auth/session`, {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!active) return;

        if (response.status === 401) {
          await SecureStore.deleteItemAsync(SESSION_TOKEN_KEY);
          if (!active) return;
          setUser(null);
          setDestination("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(`Session validation failed: HTTP ${response.status}`);
        }

        const restoredUser = (await response.json()) as UserResponse;
        if (!active) return;

        // Match the data hydration performed after a normal login.
        await downloadUserDataToLocalDb(restoredUser.userId);
        if (!active) return;

        setUser(restoredUser);
        setDestination("/home");
      } catch (cause) {
        console.error("Session restoration failed:", cause);
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not restore your session."
          );
        }
      }
    }

    void restoreSession();
    return () => {
      active = false;
    };
  }, [attempt, setUser]);

  if (destination) {
    return <Redirect href={destination} />;
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" />
      <Text style={styles.message}>
        {error ? `Unable to restore your session: ${error}` : "Restoring your session..."}
      </Text>
      {error ? (
        <Text style={styles.retry} onPress={() => setAttempt((value) => value + 1)}>
          Tap to retry
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  message: {
    marginTop: 16,
    textAlign: "center",
  },
  retry: {
    marginTop: 20,
    textDecorationLine: "underline",
    fontWeight: "600",
  },
});
