// The import basics
import { Button, Icon } from "@rneui/themed"; // New button lets Icons be used
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

// --------------------------------------------------------------------------

// Descriptors for all of the buttons that change to match selection
export default function ProfileScreen() {
  const [description, setDescription] = useState({
    unit: "imperial",
    theme: "light",
    notifications: "on - all",
    watch: "on",
    cloud: "on",
    delete: "no"
  });
/*================================================================================================*/
// Functions bring up selection screens and update description variables using alert.

// Choose between Metric and imperial units
  const showUnitsMenu = () => {
    Alert.alert(
      "Unit System",
      "Select your preferred units",
      [
        {
          text: "Metric",
          onPress: () => {
            setDescription((prev) => ({
              ...prev,
              unit: "metric",
            }));
          },
        },
        {
          text: "Imperial",
          onPress: () => {
            setDescription((prev) => ({
              ...prev,
              unit: "imperial",
            }));
          },
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    );
  };

  // Choose app color theme from light, dark, and system default. (needs color themes to match)
  const showThemesMenu = () => {
    Alert.alert(
      "App Theme",
      "Select your preferred theme",
      [
        {
          text: "Dark",
          onPress: () => {
            setDescription((prev) => ({
              ...prev,
              theme: "dark",
            }));
          },
        },
        {
          text: "Light",
          onPress: () => {
            setDescription((prev) => ({
              ...prev,
              theme: "light",
            }));
          },
        },
        {
          text: "System Default",
          onPress: () => {
            setDescription((prev) => ({
              ...prev,
              theme: "default",
            }));
          },
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    );
  };

  // Turn cloud backups on and off
  const showCloudMenu = () => {
    Alert.alert(
      "Cloud Backup",
      "Would you like basic data to be saved to the cloud? Items include: previous month's weights, workout plans, height, birthdate, neck/waist circumference, and name",
      [
        {
          text: "On",
          onPress: () => {
            setDescription((prev) => ({
              ...prev,
              cloud: "on",
            }));
          },
        },
        {
          text: "Off",
          onPress: () => {
            setDescription((prev) => ({
              ...prev,
              cloud: "off",
            }));
          },
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    );
  };

  // Turn watch data collection on and off
  const showWatchMenu = () => {
    Alert.alert(
      "Watch Health Data",
      "control whether watch data is used within the app to track steps and exercise time. (all data remains local)",
      [
        {
          text: "On",
          onPress: () => {
            setDescription((prev) => ({
              ...prev,
              watch: "on",
            }));
          },
        },
        {
          text: "Off",
          onPress: () => {
            setDescription((prev) => ({
              ...prev,
              watch: "off",
            }));
          },
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    );
  };

  // Delete your account (does nothing rn)
  const showDeleteMenu = () => {
    Alert.alert(
      "Delete Account",
      "Account and all associated data will be deleted. Are you sure you'd like to continue?",
      [
        {
          text: "Delete Account",
          onPress: () => {
            setDescription((prev) => ({
              ...prev,
              delete: "yes",
            }));
          },
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    );
  };
  
  /*=======================================================================================================
  A set of buttons split into categories. Each has an icon, title, description, and descriptor to show current choice. 
  
  Follows the following color theme:
    Category text: Colors.textPrimary
    Button text: Colors.textPrimary
    Button BG: Colors.Primary
    Icons: Colors.textPrimary
  */
  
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
          title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  Physical Attributes
                </Text>
                <Text>
                  height, age, neck circumference, etc
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.textPrimary}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "person-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleStd}
          onPress={() => router.push("/home")}
        />
      </View>

      {/* App Apearance category */}
      <View  style={styles.category}>

        <Text>APPEARANCE</Text>
        {/* Update Visible features (eg. workout screen, weight screen, AI, steps) in a seperate screen */}
        <Button
          title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  Widget Preferences
                </Text>
                <Text>
                  show/hide screens
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.textPrimary}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "settings-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleTop}
          onPress={() => router.push("/home")}
        />

        {/* Choose between metric and imperial units via alert menu and updates description.unit */}
        <Button
          title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  Measurement Units
                </Text>
                <Text>
                  imperial or metric
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text> 
                  {description.unit === "metric" ? "metric" : "imperial"} 
                </Text>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.textPrimary}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "swap-horizontal-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleMid}
          onPress= {showUnitsMenu}
        />

        {/* Choose between dark, light, and default theme via alert menu and update description.theme */}
        <Button
          title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  App Themes
                </Text>
                <Text>
                  styling of the app
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text>
                {description.theme === "default"
                  ? "System Default"
                  : description.theme === "dark"
                  ? "Dark"
                  : "Light"}
              </Text>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.textPrimary}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "contrast-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleBot}
          onPress={showThemesMenu}
        />
      </View>

      {/* Permissions category */}
      <View  style={styles.category}>
        <Text>PERMISSIONS</Text>

        {/* Leads to a screen to choose notification settings in a seperate screen */}
        <Button
          title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  Notifications
                </Text>
                <Text>
                  recieve reminders
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text>{description.notifications}</Text>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.textPrimary}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "notifications-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleTop}
          onPress={() => router.push("/home")}
        />

        {/* Brings up on/off dialog for health data perms via alert menu and update description.watch*/}
        <Button
          title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  Watch Health Data
                </Text>
                <Text>
                  get steps and exercise data
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text>{description.watch}</Text>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.textPrimary}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "footsteps-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleMid}
          onPress={showWatchMenu}
        />

        {/* Brings up on/off dialog for cloud backup of health data (weight, measurements, excercises) via alert menu and update description.cloud*/}
        <Button
                    title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  Cloud Backup
                </Text>
                <Text>
                  save workouts and user data to the cloud
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text>{description.cloud}</Text>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.textPrimary}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "cloud-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleBot}
          onPress={showCloudMenu}
        />

      </View>

      {/* Logs out user and deletes their account from the cloud (with confirmation dialog) via alert menu and update description.delete*/}
      <Button
          title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  Delete Account
                </Text>
                <Text>
                  permanently deletes your account and data
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.textPrimary}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "trash-outline",
            type: "ionicon",
            color: Colors.textPrimary,
          }}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleStd}
          onPress={showDeleteMenu}
        />
    </View>
  );
}

// --------------------------------------------------------------------------
// Styles taken from assessment screen and modified to add new ones for profile.

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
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

  // New Styles for the button styling
  buttonIconContainer: {
    position: "absolute",
    left: 7,
  },
  buttonTitleStyle: {
    textAlign: "left",
    flex: 1,
    marginLeft: 35,
    color: Colors.textPrimary,
  },
  buttonStyleTop: {
    backgroundColor: Colors.primary,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    height: 50,
  },
  buttonStyleMid: {
    backgroundColor: Colors.primary,
    height: 50,
  },
  buttonStyleBot: {
    backgroundColor: Colors.primary,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    height: 50,
  },
  buttonStyleStd: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    height: 50,
  }
});