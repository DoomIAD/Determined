// Import Expo Router Stack navigator.
// Stack gives us simple screen-to-screen navigation.
import { Stack } from "expo-router";
import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider as NavigationThemeProvider,
} from "expo-router/react-navigation";
import { StatusBar } from "expo-status-bar";

import { cancelAllNotifications, setupNotifications } from "@/components/notis/notifications";
import { ThemeProvider, useTheme } from "@/components/theme/GetTheme";
import { UserProvider } from "@/context/UserContext";
import { useEffect } from "react";
import { initializeDatabase, populateDatabase, resetDatabase } from "../db/schema";

// Lives inside ThemeProvider so it can read the current theme
function ThemedStack() {
  const { colors, isDark } = useTheme();

  // Keeps navigation backgrounds and borders in sync with the app theme
  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      background: colors.background,
      card: colors.background,
      text: colors.textPrimary,
      border: colors.border,
      primary: colors.primary,
    },
  };

  return (
    <NavigationThemeProvider value={navTheme}>
      {/* Set explicitly so it follows the in-app choice, not just the OS */}
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }} />
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  // Sets upm notifications and notification channels for Android. This is done at the root level so it runs once when the app starts.
  useEffect(() => {
    setupNotifications().catch(console.error);
  }, []);
  // Wipes the DB, creates the tables, and fills with example data
  // Had to change to await because they were happening out of order
  useEffect(() => {
    async function initializeApp() {
        await cancelAllNotifications();
        await resetDatabase();
        await initializeDatabase();
        await populateDatabase();
    }
    initializeApp();
  }, []);

  return (
    <UserProvider>
      <ThemeProvider>
        <ThemedStack />
      </ThemeProvider>
    </UserProvider>
  );
}