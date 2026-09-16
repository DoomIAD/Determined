// The import basics
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { Button, Icon } from "@rneui/themed"; // New button lets Icons be used
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import ModalDropdown from "../components/forms/ModalDropdown2"; // uses a modified dropdown
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

// --------------------------------------------------------------------------

// Descriptors for all of the buttons that change to match selection
export default function ProfileScreen() {
  const [settingsValues, setSettingsValues] = useState({
    unit: "imperial",
    theme: "light",
    notifications: "On - all",
    watch: true,
    cloud: true,
    delete: false,
  });

  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [unitModalVisible, setUnitModalVisible] = useState(false);
  const [watchModalVisible, setWatchModalVisible] = useState(false);
  const [cloudModalVisible, setCloudModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  
/*================================================================================================*/
  // Navigation bar functions
  // Navigate to the home page.
  const handleHome = () => {
    router.push("/home");
  };

  // Navigate to workout history and progress.
  const handleHistory = () => {
    router.push("/history");
  };

  // Navigate to the workout screen.
  const handleWorkouts = () => {
    router.push("/workouts");
  };

    // Navigate to the user chat screen.
  const handleCoach = () => {
    router.push("/coach");
  };
  //------------------------------------------------------------

  // Functions bring up selection screens and update settingsValues variables using alert.

  // Choose between Metric and Imperial units
  const showUnitsMenu = () => {
    setUnitModalVisible(true);
  };

  // Choose app color theme
  const showThemesMenu = () => {
    setThemeModalVisible(true);
  };

  // Turn cloud backups on and off
  const showCloudMenu = () => {
    setCloudModalVisible(true);
  };

  // Turn watch data collection on and off
  const showWatchMenu = () => {
    setWatchModalVisible(true);
  };

  // Delete your account (does nothing rn)
  const showDeleteMenu = () => {
    Alert.alert(
      "Delete Account",
      "Account and all associated data will be deleted. Are you sure you'd like to continue?",
      [
        {
          text: "Delete Account",
          style: "destructive",
          onPress: () => {
            setSettingsValues((prev) => ({
              ...prev,
              delete: true,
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
      
      <View style={styles.backButtonContainer}>
        <Pressable onPress={() => router.back()}>
          <FontAwesomeIcon
            icon={faCircleArrowLeft}
            style={styles.backIcon}
            size={30}
          />
          <Text style={styles.backText}> Go Back</Text>
        </Pressable>
      </View>

      {/* Back button and title */}
      <View style={styles.titleBar}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <FontAwesomeIcon
            icon={faCircleArrowLeft}
            style={styles.backIcon}
            size={30}
          />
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
          onPress={() => router.push("/profile_attribute")}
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
          onPress={() => router.push("/profile_widget")}
        />

        {/* Choose between metric and imperial units via alert menu and updates settingsValues.unit */}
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
                  {settingsValues.unit === "metric" ? "Metric" : "Imperial"} 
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

        {/* Choose between dark, light, and default theme via alert menu and update settingsValues.theme */}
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
                {settingsValues.theme === "default"
                  ? "System Default"
                  : settingsValues.theme === "dark"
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
                <Text>{settingsValues.notifications}</Text>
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
          onPress={() => router.push("/profile_notification")}
        />

        {/* Brings up on/off dialog for health data perms via alert menu and update settingsValues.watch*/}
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
                <Text>{settingsValues.watch ? "On" : "Off"}</Text>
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

        {/* Brings up on/off dialog for cloud backup of health data (weight, measurements, excercises) via alert menu and update settingsValues.cloud*/}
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
                <Text>{settingsValues.cloud ? "On" : "Off"}</Text>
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

      {/* =============== Modal Dropdowns ================================*/}

      {/* unit dropdown */}
      <ModalDropdown
      // options
        data={[
          "Metric",
          "Imperial"
        ]}
        visible={unitModalVisible}
        onClose={() => setUnitModalVisible(false)}
        onSelect={(unit) => {
          let selectedUnit = "imperial";

          if (unit === "Metric") {
            selectedUnit = "metric";
          } else if (unit === "Imperial") {
            selectedUnit = "imperial";
          }

          // change settingsValues to match choice
          setSettingsValues((prev) => ({
            ...prev,
            unit: selectedUnit,
          }));
        }}
      />

      {/* Theme dropdown */}
      <ModalDropdown
        data={[
          "Dark",
          "Light",
          "System Default"
        ]}
        visible={themeModalVisible}
        onClose={() => setThemeModalVisible(false)}
        onSelect={(theme) => {
          let selectedTheme = "default";

          if (theme === "Dark") {
            selectedTheme = "dark";
          } else if (theme === "Light") {
            selectedTheme = "light";
          }

          setSettingsValues((prev) => ({
            ...prev,
            theme: selectedTheme,
          }));
        }}
      />

      {/* watch dropdown */}
      <ModalDropdown
        data={[
          "On",
          "Off"
        ]}
        visible={watchModalVisible}
        onClose={() => setWatchModalVisible(false)}
        onSelect={(watch) => {
          let selectedWatch = true;

          if (watch === "On") {
            selectedWatch = true;
          } else if (watch === "Off") {
            selectedWatch = false;
          }

          setSettingsValues((prev) => ({
            ...prev,
            watch: selectedWatch,
          }));
        }}
      />

      {/* cloud dropdown */}
      <ModalDropdown
        data={[
          "On",
          "Off"
        ]}
        visible={cloudModalVisible}
        onClose={() => setCloudModalVisible(false)}
        onSelect={(cloud) => {
          let selectedCloud = false;

          if (cloud === "On") {
            selectedCloud = true;
          } else if (cloud === "Off") {
            selectedCloud = false;
          }

          setSettingsValues((prev) => ({
            ...prev,
            cloud: selectedCloud,
          }));
        }}
      />
    {/* -------------------------------------------------------------- */}
      {/* Bottom Navigation */}

      <View style={styles.bottomNavigation}>
        {/* Home is the currently active screen. */}

        <Pressable style={styles.navItem} onPress={handleHome}>
          <Text style={styles.navIcon}>⌂</Text>
          <Text style={styles.navText}>Home</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleWorkouts}>
          <Text style={styles.navIcon}>🏋️</Text>
          <Text style={styles.navText}>Workouts</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleCoach}>
          <Text style={styles.navIcon}>✨</Text>
          <Text style={styles.navText}>Coach</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleHistory}>
          <Text style={styles.navIcon}>📊</Text>
          <Text style={styles.navText}>History</Text>
        </Pressable>

        <Pressable style={styles.navItem}>
          <Text style={styles.activeNavIcon}>👤</Text>
          <Text style={styles.activeNavText}>Profile</Text>
        </Pressable>
      </View>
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
    paddingTop: 10,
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
    marginTop: 5,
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
  },

  // Taken from showDetailedWorkout.tsx
  backIcon: {
    color: Colors.primary,
    marginRight: 8,
    alignSelf: "center",
  },

    // Navigation bar taken from coach.tsx
  // Fixed navigation bar displayed at the bottom of the screen.
  bottomNavigation: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,

    flexDirection: "row",
    justifyContent: "space-around",

    backgroundColor: Colors.background,

    borderTopWidth: 1,
    borderTopColor: Colors.border,

    paddingTop: 10,
    paddingBottom: 18,
  },

  navItem: {
    alignItems: "center",
    minWidth: 55,
  },

  navIcon: {
    fontSize: 20,
    marginBottom: 4,
  },

  navText: {
    color: Colors.textSecondary,
    fontSize: 11,
  },

  // Active navigation styling makes it clear
  // that the user is currently on Home.
  activeNavIcon: {
    color: Colors.primary,
    fontSize: 24,
    marginBottom: 2,
  },

  activeNavText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "700",
  },
});