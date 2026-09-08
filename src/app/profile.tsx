// The import basics
import { Button } from "@rneui/themed";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

// --------------------------------------------------------------------------

let description = {
  unit: "feet",
  theme: "light",
  notifications: "on - all",
  watch: "on",
  cloud: "on",
}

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
        <Button
          title=
            <View style={{ flex: 1, marginLeft: 40 }}>
              <Text style={styles.buttonText}>
                Physical Attributes
              </Text>
              <Text>
                height, age, neck circumference, etc
              </Text>
            </View>
          icon={{
            name: "person-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={{
            position: "absolute",
            left: 7,
          }}
          titleStyle={{
            textAlign: "left",
            flex: 1,
            marginLeft: 35,
            color: Colors.textPrimary,
          }}
          buttonStyle={{
            backgroundColor: Colors.primary,
            borderRadius: 8,
            height: 50,
          }}
          onPress={() => router.push("/home")}
        />
      </View>

      {/* App Apearance category */}
      <View  style={styles.category}>
        <Text>APPEARANCE</Text>
        {/* Update Visible features (eg. workout screen, weight screen, AI, steps) */}
        <Button
          title=
            <View style={{ flex: 1, marginLeft: 40 }}>
              <Text style={styles.buttonText}>
                Widget Preferences
              </Text>
              <Text>
                show/hide screens
              </Text>
            </View>
          icon={{
            name: "settings-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={{
            position: "absolute",
            left: 7,
          }}
          titleStyle={{
            textAlign: "left",
            flex: 1,
            marginLeft: 35,
            color: Colors.textPrimary,
          }}
          buttonStyle={{
            backgroundColor: Colors.primary,
            borderTopLeftRadius: 12,
            borderTopRightRadius: 12,
            height: 50,
          }}
          onPress={() => router.push("/home")}
        />

        {/* Choose between metric and imperial units */}
        <Button
          title=
            <View style={{ flex: 1, marginLeft: 40 }}>
              <Text style={styles.buttonText}>
                Measurement Units
              </Text>
              <Text>
                imperial or metric
              </Text>
            </View>
          icon={{
            name: "swap-horizontal-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={{
            position: "absolute",
            left: 7,
          }}
          titleStyle={{
            textAlign: "left",
            flex: 1,
            marginLeft: 35,
            color: Colors.textPrimary,
          }}
          buttonStyle={{
            backgroundColor: Colors.primary,
            height: 50,
          }}
          onPress={() => router.push("/home")}
        />

        {/* Choose between dark, light, and default theme */}
        <Button
          title=
            <View style={{ flex: 1, marginLeft: 40 }}>
              <Text style={styles.buttonText}>
                App Theme
              </Text>
              <Text>
                styling of the app
              </Text>
            </View>
          icon={{
            name: "contrast-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={{
            position: "absolute",
            left: 7,
          }}
          titleStyle={{
            textAlign: "left",
            flex: 1,
            marginLeft: 35,
            color: Colors.textPrimary,
          }}
          buttonStyle={{
            backgroundColor: Colors.primary,
            borderBottomLeftRadius: 12,
            borderBottomRightRadius: 12,
            height: 50,
          }}
          onPress={() => router.push("/home")}
        />
      </View>

      {/* Permissions category */}
      <View  style={styles.category}>
        <Text>PERMISSIONS</Text>

        {/* Leads to a screen to choose notification settings */}
        <Button
          title=
            <View style={{ flex: 1, marginLeft: 40 }}>
              <Text style={styles.buttonText}>
                Notifications
              </Text>
              <Text>
                recieve reminders
              </Text>
            </View>
          icon={{
            name: "notifications-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={{
            position: "absolute",
            left: 7,
          }}
          titleStyle={{
            textAlign: "left",
            flex: 1,
            marginLeft: 35,
            color: Colors.textPrimary,
          }}
          buttonStyle={{
            backgroundColor: Colors.primary,
            borderTopLeftRadius: 12,
            borderTopRightRadius: 12,
            height: 50,
          }}
          onPress={() => router.push("/home")}
        />

        {/* Brings up on/off dialog for health data perms*/}
        <Button
          title=
            <View style={{ flex: 1, marginLeft: 40 }}>
              <Text style={styles.buttonText}>
                Watch Health Data
              </Text>
              <Text>
                get steps and excercise data
              </Text>
            </View>
          icon={{
            name: "footsteps-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={{
            position: "absolute",
            left: 7,
          }}
          titleStyle={{
            textAlign: "left",
            flex: 1,
            marginLeft: 35,
            color: Colors.textPrimary,
          }}
          buttonStyle={{
            backgroundColor: Colors.primary,
            //borderRadius: 8,
            height: 50,
          }}
          onPress={() => router.push("/home")}
        />

        {/* Brings up on/off dialog for cloud backup of health data (weight, measurements, excercises) */}
        <Button
          title=
          <View style={{ flex: 1, marginLeft: 40 }}>
              <Text style={styles.buttonText}>
                Cloud Backup
              </Text>
              <Text>
                save workouts and user data to the cloud
              </Text>
            </View>
          icon={{
            name: "cloud-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={{
            position: "absolute",
            left: 7,
          }}
          titleStyle={{
            textAlign: "left",
            flex: 1,
            marginLeft: 35,
            color: Colors.textPrimary,
          }}
          buttonStyle={{
            backgroundColor: Colors.primary,
              borderBottomLeftRadius: 12,
  borderBottomRightRadius: 12,
            height: 50,
          }}
          onPress={() => router.push("/home")}
        />

      </View>

      {/* Logs out user and deletes their account from the cloud (with confirmation dialog) */}
      <Button
          title=
            <View style={{ flex: 1, marginLeft: 40 }}>
              <Text style={styles.buttonText}>
                Delete Account
              </Text>
              <Text>
                permanently deletes your account and data
              </Text>
            </View>
          icon={{
            name: "trash-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={{
            position: "absolute",
            left: 7,
          }}
          titleStyle={{
            textAlign: "left",
            flex: 1,
            marginLeft: 35,
            color: Colors.textPrimary,
          }}
          buttonStyle={{
            backgroundColor: Colors.primary,
            borderRadius: 8,
            height: 50,
          }}
          onPress={() => router.push("/home")}
        />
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