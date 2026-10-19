// The import basics
import { getSettings, updateSettingsBasic } from "@/db/settings";
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { Button, Icon } from "@rneui/themed"; // New button lets Icons be used
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import ModalDropdown from "../components/forms/ModalDropdown2"; // uses a modified dropdown
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

// --------------------------------------------------------------------------

// Descriptors for all of the buttons that change to match selection
export default function ProfileScreen() {
  const [unit, setUnit] = useState<"metric" | "imperial">("imperial");
  const [theme, setTheme] = useState<"dark" | "light" | "default">("dark");
  const [notifications, setNotifications] = useState<number>(0);
  const [watch, setWatch] = useState<0 | 1>(0);
  const [cloud, setCloud] = useState<0 | 1>(0);
  const [deleteEnabled, setDeleteEnabled] = useState<number>(0);

  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [unitModalVisible, setUnitModalVisible] = useState(false);
  const [watchModalVisible, setWatchModalVisible] = useState(false);
  const [cloudModalVisible, setCloudModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  const [loaded, setLoaded] = useState(false);

/*================================================================================================*/
  // Pulls values from DB and places into above
    useEffect(() => {
        async function loadSettings() {
            const settings = await getSettings();

            if (!settings) {
              console.log("empty")
              setLoaded(true); 
              return;
            }

            if (settings.units === "metric" || settings.units === "imperial") {
              setUnit(settings.units);
            }

            if (settings.theme === "dark" || settings.theme === "light" || settings.theme === "default") {
              setTheme(settings.theme);
            }

            if (settings.notifications !== null) {
              setNotifications(settings.notifications);
            }

            if (settings.watch === 0 || settings.watch === 1) {
              setWatch(settings.watch);
            }

            if (settings.cloud === 0 || settings.cloud === 1) {
              setCloud(settings.cloud);
            }

            setLoaded(true); 
        }
        loadSettings();
    }, []);

    // Sends user back to settings page AND saves SQL table
    const handleSave = async () => {
      await updateSettingsBasic(
        unit,
        theme,
        watch,
        cloud
      );
    };

    // Saves settings to SQL whenever a setting is changed
    useEffect(() => {
      if (!loaded) return;
      handleSave();
    }, [unit, theme, watch, cloud, loaded]);
/*================================================================================================*/

  const handleBack = async () => {
    await handleSave();
    router.back();
  };

  // Navigation bar functions
  // Navigate to the home page.
  const handleHome = async () => {
    await handleSave();
    router.push("/home");
  };


  // Navigate to workout history and progress.
  const handleHistory = async () => {
    await handleSave();
    router.push("/history");
  };

  // Navigate to the workout screen.
  const handleWorkouts = async () => {
    await handleSave();
    router.push("/workouts");
  };

    // Navigate to the user chat screen.
  const handleCoach = async () => {
    await handleSave();
    router.push("/coach");
  };
  //------------------------------------------------------------

  // Functions bring up selection screens and update variables using alert.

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
            setDeleteEnabled(1);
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
          onPress={handleBack}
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

        {/* Choose between metric and imperial units via alert menu and updates unit */}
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
                  {unit === "metric" ? "Metric" : "Imperial"} 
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

        {/* Choose between dark, light, and default theme via alert menu and update theme */}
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
                {theme === "default"
                  ? "System Default"
                  : theme === "dark"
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
                {/*Changes text according to notification value*/}
                <Text>
                  {notifications === 111
                    ? "On - all"
                    : notifications === 0
                      ? "Off - all"
                      : "On - some"}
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

        {/* Brings up on/off dialog for health data perms via alert menu and update watch*/}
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
                <Text>{watch ? "On" : "Off"}</Text>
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

        {/* Brings up on/off dialog for cloud backup of health data (weight, measurements, excercises) via alert menu and update cloud*/}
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
                <Text>{cloud ? "On" : "Off"}</Text>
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
        onSelect={(selectedUnit) => {
          if (selectedUnit === "Metric") {
            setUnit("metric");
          } else if (selectedUnit === "Imperial") {
            setUnit("imperial");
          }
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
        onSelect={(selectedTheme) => {
          if (selectedTheme === "Dark") {
            setTheme("dark");
          } else if (selectedTheme === "Light") {
            setTheme("light");
          } else if (selectedTheme === "System Default") {
            setTheme("default");
          }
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
        onSelect={(selectedWatch) => {
          if (selectedWatch === "On") {
            setWatch(1);
          }else if (selectedWatch === "Off"){
            setWatch(0);
          }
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
        onSelect={(selectedCloud) => {
          if (selectedCloud === "On") {
            setCloud(1);
          } else if (selectedCloud === "Off") {
            setCloud(0);
          }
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