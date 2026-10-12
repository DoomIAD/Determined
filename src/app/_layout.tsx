// Import Expo Router Stack navigator.
// Stack gives us simple screen-to-screen navigation.
import { Stack } from "expo-router";

// SQLite imports
import { UserProvider } from "@/context/UserContext";
import { useEffect } from "react";
import { initializeDatabase, populateDatabase, resetDatabase } from "../db/schema";
import { UserProvider } from "../context/UserContext";


export default function RootLayout() {
  // Wipes the DB, creates the tables, and fills with example data
  // Had to change to await because they were happening out of order
  useEffect(() => {
      async function initializeApp() {
          await resetDatabase();
          await initializeDatabase();
          await populateDatabase();
      }
      initializeApp();
  }, []);

  return (
    <UserProvider>
      <Stack screenOptions={{ headerShown: false, }}/>
    </UserProvider>
  );
}