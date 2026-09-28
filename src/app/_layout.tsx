// Import Expo Router Stack navigator.
// Stack gives us simple screen-to-screen navigation.
import { Stack } from "expo-router";

// SQLite imports
import { useEffect } from "react";
import { initializeDatabase } from "../db/schema";


export default function RootLayout() {
  // Initializes the DB on app startup
  useEffect(() => {
    initializeDatabase();
  }, []);
  return (
    <Stack
      screenOptions={{
        // We are creating our own screen headers,
        // Disable Expo's default header.
        headerShown: false,
      }}
    />
  );
}