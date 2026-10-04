// Import Expo Router Stack navigator.
// Stack gives us simple screen-to-screen navigation.
import { Stack } from "expo-router";

// SQLite imports
import { useEffect } from "react";
import { initializeDatabase } from "../db/schema";
import { UserProvider } from "../context/UserContext";


export default function RootLayout() {
  // Keep the existing SQLite initialization.
  useEffect(() => {
    initializeDatabase();
  }, []);

  return (
    <UserProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />
    </UserProvider>
  );
}