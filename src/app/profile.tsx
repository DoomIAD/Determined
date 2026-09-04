// The import basics
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

// --------------------------------------------------------------------------
export default function ProfileScreen() {
  return (
    <View style={styles.container}>

      {/* Back button and title */}
      <View style={styles.titleBar}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.backButtonText}>←</Text>
        </Pressable>
        <Text style={styles.title}>Settings</Text>
      </View>

      {/* Leads to screen to modify user's attributes (eg. height, birthdate, neck circumferance, waist circumferance) */}
      <View  style={styles.category}>


        <Text>PROFILE</Text>
        <Pressable
          style={styles.profileButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.buttonText}>Edit Attributes</Text>
        </Pressable>
      </View>

      {/* App Apearance category */}
      <View  style={styles.category}>
        <Text>APPEARANCE</Text>
        {/* Update Visible features (eg. workout screen, weight screen, AI, steps) */}
        <Pressable
          style={styles.profileButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.buttonText}>Widget Preferences</Text>
        </Pressable>

        {/* Choose between metric and imperial units */}
        <Pressable
          style={styles.profileButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.buttonText}>Measurement Unites</Text>
        </Pressable>

        {/* Choose between dark, light, and default theme */}
        <Pressable
          style={styles.profileButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.buttonText}>App Theme</Text>
        </Pressable>
      </View>

      {/* Permissions category */}
      <View  style={styles.category}>
        <Text>PERMISSIONS</Text>

        {/* Leads to a screen to choose notification settings */}
        <Pressable
          style={styles.profileButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.buttonText}>Notifications</Text>
        </Pressable>

        {/* Brings up on/off dialog for health data perms*/}
        <Pressable
          style={styles.profileButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.buttonText}>Watch Health Data</Text>
        </Pressable>

        {/* Brings up on/off dialog for cloud backup of health data (weight, measurements, excercises) */}
        <Pressable
          style={styles.profileButton}
          onPress={() => router.push("/home")}
        >
          <Text style={styles.buttonText}>Cloud Backup</Text>
        </Pressable>
      </View>

      {/* Logs out user and deletes their account from the cloud (with confirmation dialog) */}
      <Pressable
        style={styles.profileButton}
        onPress={() => router.push("/home")}
      >
        <Text style={styles.buttonText}>Delete Account</Text>
      </Pressable>
    </View>
  );
}

// --------------------------------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    //justifyContent: "center",
    //alignItems: "center",
    backgroundColor: Colors.background,
    //paddingHorizontal: Layout.screenPadding,
    padding: 20,
  },

  title: {
    color: Colors.textPrimary,
    fontSize: 30,
    fontWeight: "700",
    marginLeft: 10,
    paddingTop: 20,
  },

  description: {
    color: Colors.textSecondary,
    fontSize: 16,
    textAlign: "center",
    marginBottom: Layout.spacingLg,
  },

  backButton: {
    //backgroundColor: Colors.primary,
    //borderRadius: Layout.borderRadiusMd,
    //paddingHorizontal: Layout.spacingLg,
    //paddingVertical: Layout.spacingMd,
    //position: 'absolute',
    paddingTop: 12,
    left: 5,

  },

  backButtonText: {
    color: Colors.primary,
    fontSize: 30,
    fontWeight: "600",
  },

  category: {
    width: '100%',
    marginBottom: 24,
  },

  categoryTitle: {
    marginBottom: 8,
    fontWeight: 'bold',
  },

  profileButton: {
    width: '100%',
    padding: 16,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    marginBottom: 4,
  },

  buttonText: {
    fontSize: 16,
  },

  titleBar: {
    marginTop: 10,
    width: '100%',
    height: 100,
    flexDirection: 'row',
    alignItems: 'center',
  },
});