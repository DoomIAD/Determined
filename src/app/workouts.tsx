// Expo Router allows this screen to navigate back to Home.
import { router } from "expo-router";

// Basic React Native components used for this placeholder screen.
import { Pressable, StyleSheet, Text, View } from "react-native";

// Shared application colors and spacing.
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

// --------------------------------------------------------------------------

// Placeholder for the workout management screen.
// The full workout functionality will be implemented later.
export default function WorkoutsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Workouts</Text>

      <Text style={styles.description}>
        Workout creation and tracking.
      </Text>

      {/* Temporary navigation back to Home. */}
      <Pressable
        style={styles.backButton}
        onPress={() => router.push("/home")}
      >
        <Text style={styles.backButtonText}>Back to Home</Text>
      </Pressable>
    </View>
  );
}

// --------------------------------------------------------------------------
// Screen-specific styles.
// --------------------------------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
    paddingHorizontal: Layout.screenPadding,
  },

  title: {
    color: Colors.textPrimary,
    fontSize: 30,
    fontWeight: "700",
    marginBottom: Layout.spacingMd,
  },

  description: {
    color: Colors.textSecondary,
    fontSize: 16,
    textAlign: "center",
    marginBottom: Layout.spacingLg,
  },

  backButton: {
    backgroundColor: Colors.primary,
    borderRadius: Layout.borderRadiusMd,
    paddingHorizontal: Layout.spacingLg,
    paddingVertical: Layout.spacingMd,
  },

  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});