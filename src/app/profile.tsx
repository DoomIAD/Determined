// The import basics
import { useTheme } from "@/components/theme/GetTheme";
import { useProfileStyles } from "@/components/theme/profileThemes";
import { getSettings, updateSettingsBasic } from "@/db/settings";
import { Button, Icon } from "@rneui/themed"; // New button lets Icons be used
import { router } from "expo-router";
import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from "react";
import {
    Alert,
    Image,
    Pressable,
    Text,
    View
} from "react-native";
import { clearLocalUserData } from "../api/syncBackend";
import ModalDropdown from "../components/forms/ModalDropdown2"; // uses a modified dropdown
import { initializeDatabase, resetDatabase } from "../db/schema";
import * as SecureStore from 'expo-secure-store';
// --------------------------------------------------------------------------

// Descriptors for all of the buttons that change to match selection
export default function ProfileScreen() {
  const { colors: Colors, preference: theme, setPreference: setTheme } = useTheme();
  const styles = useProfileStyles(); // shared styles from GlobalStyles.ts

  const [unit, setUnit] = useState<"metric" | "imperial">("imperial");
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
  const handlesHome = async () => {
    await handleSave();
    router.push("/home");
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

  // Navigate to the user profile screen.
  const handleProfile = () => {
    router.push("/profile");
  };

  // Navigate to the history screen.
  const handleHistory = () => {
    router.push("/history");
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

const handleLogOut = async () => { 
    try {
        // wipe local db
        await resetDatabase();
        await initializeDatabase();
        // remove session token
        await SecureStore.deleteItemAsync("fitness_session_token");
        // go back to login
        router.push("/");
        
    } catch (error) {
        console.error("Error during logout:", error);
    }
};

  /*=======================================================================================================
  A set of buttons split into categories. Each has an icon, title, description, and descriptor to show current choice. 
  
  Follows the following color theme:
    Category textStyle: Colors.primaryText
    Button textStyle: Colors.primaryText
    Button BG: Colors.Primary
    Icons: Colors.primaryText
  */
  
  return (
    <View style={styles.container}>

      {/* Back button and title */}
      <View style={styles.titleBar}>
        <Text style={styles.title}>Settings</Text>
      </View>

      {/* Leads to screen to modify user's attributes (eg. height, birthdate, neck circumferance, waist circumferance) */}
      <View  style={styles.category}>
      <Text style={styles.categoryTitle}>PROFILE</Text>
        <Button
          title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  Physical Attributes
                </Text>
                <Text style={styles.buttonSubtext}>
                  height, age, neck circumference, etc
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.primaryText}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "person-outline",
            type: "ionicon",
            color: Colors.primaryText,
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

        <Text style={styles.categoryTitle}>APPEARANCE</Text>

        {/* 
        Update Visible features (eg. workout screen, weight screen, AI, steps) in a seperate screen
        <Button
          title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  Widget Preferences
                </Text>
                <Text style={styles.buttonSubtext}>
                  show/hide screens
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.primaryText}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "settings-outline",
            type: "ionicon",
            color: Colors.primaryText,
          }}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleTop}
          onPress={() => router.push("/profile_widget")}
        />
        */}

        {/* Choose between metric and imperial units via alert menu and updates unit */}
        <Button
          title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  Measurement Units
                </Text>
                <Text style={styles.buttonSubtext}>
                  imperial or metric
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={styles.buttonKey}> 
                  {unit === "metric" ? "Metric" : "Imperial"} 
                </Text>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.primaryText}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "swap-horizontal-outline",
            type: "ionicon",
            color: Colors.primaryText,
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
                <Text style={styles.buttonSubtext}>
                  styling of the app
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={styles.buttonKey}>
                {theme === "default"
                  ? "System Default"
                  : theme === "dark"
                  ? "Dark"
                  : "Light"}
              </Text>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.primaryText}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "contrast-outline",
            type: "ionicon",
            color: Colors.primaryText,
          }}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleMid}
          onPress={showThemesMenu}
        />


        {/* Leads to a screen to choose notification settings in a seperate screen */}
        <Button
          title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  Notifications
                </Text>
                <Text style={styles.buttonSubtext}>
                  recieve reminders
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                {/*Changes text according to notification value*/}
                <Text style={styles.buttonKey}>
                  {notifications === 111
                    ? "On - all"
                    : notifications === 0
                      ? "Off - all"
                      : "On - some"}
                </Text>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.primaryText}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "notifications-outline",
            type: "ionicon",
            color: Colors.primaryText,
          }}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleBot}
          onPress={() => router.push("/profile_notification")}
        />
      </View>

      {/* Permissions category
      <View  style={styles.category}>
        <Text style={styles.categoryTitle}>PERMISSIONS</Text>
      */}

        {/* Brings up on/off dialog for health data perms via alert menu and update watch
        <Button
          title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  Watch Health Data
                </Text>
                <Text style={styles.buttonSubtext}>
                  get steps and exercise data
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={styles.buttonKey}>{watch ? "On" : "Off"}</Text>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.primaryText}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "footsteps-outline",
            type: "ionicon",
            color: Colors.primaryText,
          }}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleMid}
          onPress={showWatchMenu}
        />
        */}

        {/* Brings up on/off dialog for cloud backup of health data (weight, measurements, excercises) via alert menu and update cloud
        <Button
                    title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  Cloud Backup
                </Text>
                <Text style={styles.buttonSubtext}>
                  save workouts and user data to the cloud
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={styles.buttonKey}>{cloud ? "On" : "Off"}</Text>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.primaryText}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "cloud-outline",
            type: "ionicon",
            color: Colors.primaryText,
          }}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleBot}
          onPress={showCloudMenu}
        />

      </View>
      */}

      {/* Logs out user and deletes their account from the cloud (with confirmation dialog) via alert menu and update description.delete
      <Button
          title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  Delete Account
                </Text>
                <Text style={styles.buttonSubtext}>
                  permanently deletes your account and data
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.primaryText}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "trash-outline",
            type: "ionicon",
            color: Colors.primaryText,
          }}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleStd}
          onPress={showDeleteMenu}
        />
        */}

      {/* log out btn */}
      <Button
          title={
            <View style={{ flex: 1, marginLeft: 40, flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>
                  Log Out
                </Text>
                <Text style={styles.buttonSubtext}>
                  Sign out of account
                </Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Icon
                  name="chevron-forward-outline"
                  type="ionicon"
                  color={Colors.primaryText}
                  size={20}
                />
              </View>
            </View>
          }
          icon={{
            name: "log-out-outline",
            type: "ionicon",
            color: Colors.primaryText,
          }}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleStd}
          onPress={handleLogOut}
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
    {/* --------------------------------------------------------------------------- */}
      {/* Bottom Navigation */}

      <View style={styles.bottomNavigation}>
        <Pressable style={styles.navItem} onPress={handlesHome}>
          <Image
          source={require('@/assets/images/house.png')}
          style={styles.navIcon}
          resizeMode="contain"
          />
          <Text style={styles.navText}>Home</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleWorkouts}>
          <Image
          source={require('@/assets/images/dumbbell.png')}
          style={styles.navIcon}
          resizeMode="contain"
          />
          <Text style={styles.navText}>Workouts</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleCoach}>
          <Image
          source={require('@/assets/images/sparkles.png')}
          style={styles.navIcon}
          resizeMode="contain"
          />
          <Text style={styles.navText}>Coach</Text>
        </Pressable>

        {/* History is the currently active screen. */}
        <Pressable style={styles.navItem} onPress={handleHistory}>
          <Image
          source={require('@/assets/images/chart.png')}
          style={styles.navIcon}
          resizeMode="contain"
          />
          <Text style={styles.navText}>History</Text>
        </Pressable>

        <Pressable style={styles.navItem}>
          <Image
          source={require('@/assets/images/user.png')}
          style={styles.activeNavIcon}
          resizeMode="contain"
          />
          <Text style={styles.activeNavText}>Profile</Text>
        </Pressable>
      </View>
    </View>
  );
}