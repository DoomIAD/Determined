// The import basics
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

// --------------------------------------------------------------------------
export default function ProfileScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      {/* Leads to screen to modify user's attributes (eg. height, birthdate, neck circumferance, waist circumferance) */}
      <View>

        <Pressable
          style={styles.backButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.backButtonText}>Back</Text>
        </Pressable>

        <Text>PROFILE</Text>
        <Pressable
          style={styles.backButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.backButtonText}>Edit Attributes</Text>
        </Pressable>
      </View>

      {/* App Apearance category */}
      <View>
        <Text>APPEARANCE</Text>
        {/* Update Visible features (eg. workout screen, weight screen, AI, steps) */}
        <Pressable
          style={styles.backButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.backButtonText}>Widget Preferences</Text>
        </Pressable>

        {/* Choose between metric and imperial units */}
        <Text>UNITS</Text>
        <Pressable
          style={styles.backButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.backButtonText}>Measurement Unites</Text>
        </Pressable>

        {/* Choose between dark, light, and default theme */}
        <Pressable
          style={styles.backButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.backButtonText}>App Theme</Text>
        </Pressable>
      </View>

      {/* Permissions category */}
      <View>
        <Text>PERMISSIONS</Text>

        {/* Leads to a screen to choose notification settings */}
        <Pressable
          style={styles.backButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.backButtonText}>Notifications</Text>
        </Pressable>

        {/* Brings up on/off dialog for health data perms*/}
        <Pressable
          style={styles.backButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.backButtonText}>Watch Health Data</Text>
        </Pressable>

        {/* Brings up on/off dialog for cloud backup of health data (weight, measurements, excercises) */}
        <Pressable
          style={styles.backButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.backButtonText}>Cloud Backup</Text>
        </Pressable>
      </View>

      {/* Logs out user and deletes their account from the cloud (with confirmation dialog) */}
      <Pressable
        style={styles.backButton}
        onPress={() => router.push("/home")}
      >
        <Text style={styles.backButtonText}>Delete Account</Text>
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