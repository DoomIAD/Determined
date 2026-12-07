// Import Expo Router Stack navigator.
// Stack gives us simple screen-to-screen navigation.
import { Stack } from "expo-router";
import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider as NavigationThemeProvider,
} from "expo-router/react-navigation";
import { StatusBar } from "expo-status-bar";

import { syncExercisesOnStartup } from "@/api/exerciseSync";
import {
    refreshNotifications,
    setupNotifications
} from "@/components/notis/notifications";
import { syncWorkoutReminders } from "@/components/notis/workoutReminder";
import { ThemeProvider, useTheme } from "@/components/theme/GetTheme";
import { UserProvider } from "@/context/UserContext";
import { useEffect } from "react";
import { AppState } from "react-native";
import NetworkBanner from "../components/ui/NetworkBanner";
import { initializeDatabase } from "../db/schema";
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
      text: colors.primaryText,
      border: colors.border,
      primary: colors.primary,
    },
  };

  return (
    <NavigationThemeProvider value={navTheme}>
      {/* Set explicitly so it follows the in-app choice, not just the OS */}
      <StatusBar style={isDark ? "light" : "dark"} />
      <NetworkBanner />
      <Stack screenOptions={{ headerShown: false }} />
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  useEffect(() => {
    // Becomes true once startup finishes, so a foreground refresh
    // can't run while the database is still being rebuilt.
    let ready = false;

    // Wipes the DB, creates the tables, and fills with example data
    // Had to change to await because they were happening out of order
    async function initializeApp() {
      //await resetDatabase();
      await initializeDatabase();
      await syncExercisesOnStartup();
      // await logDatabaseColumns()
      // await populateDatabase();
      await setupNotifications();
      // await cancelAllNotifications(); // dev only: remove along with the DB reset
      await syncWorkoutReminders();
      await refreshNotifications();
      ready = true;
    }
    initializeApp().catch(console.error);

    // Re-sync notifications every time the app returns to the foreground
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active" && ready) {
        refreshNotifications().catch(console.error);
      }
    });
    return () => sub.remove();
  }, []);

  return (
    <UserProvider>
      <ThemeProvider>
        <ThemedStack />
      </ThemeProvider>
    </UserProvider>
  );
}