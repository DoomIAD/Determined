// Expo Router handles navigation between application screens.
import { router } from "expo-router";

import { Pressable, StyleSheet, Text, View } from "react-native";

import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

// --------------------------------------------------------------------------
export default function ProfileScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>

      <Text style={styles.description}>
        User profile information and settings Yay
      </Text>

      {/* Leads to screen to modify user's attributes (eg. height, birthdate, neck circumferance, waist circumferance) */}
      <Pressable
        style={styles.backButton}
        onPress={() => router.push("/home")}
      >
        <Text style={styles.backButtonText}>Edit Attributes</Text>
      </Pressable>

      {/* Choose between metric and imperial units */}
      <Pressable
        style={styles.backButton}
        onPress={() => router.push("/home")}
      >
        <Text style={styles.backButtonText}>Measurement Unites</Text>
      </Pressable>

      {/* Update Visible features (eg. workout screen, weight screen, AI, steps) */}
      <Pressable
        style={styles.backButton}
        onPress={() => router.push("/home")}
      >
        <Text style={styles.backButtonText}>Widget Preferences</Text>
      </Pressable>

      {/* Choose between dark, light, and default theme */}
      <Pressable
        style={styles.backButton}
        onPress={() => router.push("/home")}
      >
        <Text style={styles.backButtonText}>App Theme</Text>
      </Pressable>

      {/* Leads to a screen to modify the things accesible by the app (eg. watch data, notifications ( would like additional notifcation options), internet backup) */}
      <Pressable
        style={styles.backButton}
        onPress={() => router.push("/home")}
      >
        <Text style={styles.backButtonText}>App Access</Text>
      </Pressable>

      {/* Logs out user and deletes their account from the cloud */}
      <Pressable
        style={styles.backButton}
        onPress={() => router.push("/home")}
      >
        <Text style={styles.backButtonText}>Delete Account</Text>
      </Pressable>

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