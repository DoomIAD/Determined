// Import Expo Router Stack navigator.
// Stack gives us simple screen-to-screen navigation.
import { Stack } from "expo-router";

export default function RootLayout() {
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