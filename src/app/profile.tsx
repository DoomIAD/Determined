// The import basics
import BottomNavigation from "@/components/navigation/BottomNavigation";
import { useTheme } from "@/components/theme/GetTheme";
import { useProfileStyles } from "@/components/theme/globalStyles";
import { getSettings, updateSettingsBasic } from "@/db/settings";
import Ionicons from "@react-native-vector-icons/ionicons/static"; // New button lets Icons be used
import { Button } from "@rneui/themed";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import ModalDropdown from "../components/forms/ModalDropdown2";
// --------------------------------------------------------------------------

// Descriptors for all of the buttons that change to match selection
export default function ProfileScreen() {
  const {
    colors: Colors,
    preference: theme,
    setPreference: setTheme,
  } = useTheme();
  const styles = useProfileStyles(); // shared styles from GlobalStyles.ts

  const [unit, setUnit] = useState<"metric" | "imperial">("imperial");
  const [notifications, setNotifications] = useState<number>(0);
  const [watch, setWatch] = useState<0 | 1>(0);
  const [deleteEnabled, setDeleteEnabled] = useState<number>(0);

  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [unitModalVisible, setUnitModalVisible] = useState(false);
  const [watchModalVisible, setWatchModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  const [loaded, setLoaded] = useState(false);

  /*================================================================================================*/
  // Pulls values from DB and places into above
  useEffect(() => {
    async function loadSettings() {
      try {
        const settings = await getSettings();
        if (settings) {
          setUnit(settings.units);
          setNotifications(settings.notifications);
          setWatch(settings.watch);
        }
        setLoaded(true);
      } catch (error) {
        console.error("Failed to load profile settings:", error);
        Alert.alert("Unable to load settings", "Please try again.");
      }
    }

    void loadSettings();
  }, []);

  // Sends user back to settings page AND saves SQL table
  const handleSave = async (): Promise<boolean> => {
    try {
      await updateSettingsBasic(unit, theme, watch);
      return true;
    } catch (error) {
      console.error("Failed to save profile settings:", error);
      Alert.alert("Unable to save settings", "Please try again.");
      return false;
    }
  };

  // Saves settings to SQL whenever a setting is changed
  useEffect(() => {
    if (!loaded) return;
    void handleSave();
  }, [unit, theme, watch, loaded]);
  /*================================================================================================*/

  //------------------------------------------------------------

  // Functions bring up selection screens and update variables using alert.

  // Choose between Metric and Imperial units
  const handleAttributeMenu = async () => {
    if (await handleSave()) {
      router.push("/profile_attribute");
    }
  }

  const showUnitsMenu = () => {
    setUnitModalVisible(true);
  };

  // Choose app color theme
  const showThemesMenu = () => {
    setThemeModalVisible(true);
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
      ],
    );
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
      <ScrollView
        style={styles.settingsScrollView}
        contentContainerStyle={styles.settingsScrollContent}
      >
        {/* Profile screen heading */}
        <View style={styles.titleBar}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>
            Manage your fitness and app preferences
          </Text>
        </View>

        {/* Leads to screen to modify user's attributes (eg. height, birthdate, neck circumferance, waist circumferance) */}
        <View style={styles.category}>
          <Text style={styles.categoryTitle}>PROFILE</Text>
          <Button
            title={
              <View
                style={{
                  flex: 1,
                  marginLeft: 40,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.buttonText}>Physical Attributes</Text>
                  <Text style={styles.buttonSubtext}>
                    height, age, neck circumference, etc
                  </Text>
                </View>

                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons
                    name="chevron-forward-outline"
                    color={Colors.primaryText}
                    size={20}
                  />
                </View>
              </View>
            }
            icon={
              <Ionicons
                name="person-outline"
                size={20}
                color={Colors.primaryText}
              />
            }
            iconPosition="left"
            iconContainerStyle={styles.buttonIconContainer}
            titleStyle={styles.buttonTitleStyle}
            buttonStyle={styles.buttonStyleStd}
            onPress={handleAttributeMenu}
          />
        </View>

        {/* App Apearance category */}
        <View style={styles.category}>
          <Text style={styles.categoryTitle}>APPEARANCE</Text>

          {/* Choose between metric and imperial units via alert menu and updates unit */}
          <Button
            title={
              <View
                style={{
                  flex: 1,
                  marginLeft: 40,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.buttonText}>Measurement Units</Text>
                  <Text style={styles.buttonSubtext}>imperial or metric</Text>
                </View>

                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Text style={styles.buttonKey}>
                    {unit === "metric" ? "Metric" : "Imperial"}
                  </Text>
                  <Ionicons
                    name="chevron-forward-outline"
                    color={Colors.primaryText}
                    size={20}
                  />
                </View>
              </View>
            }
            icon={
              <Ionicons
                name="swap-horizontal-outline"
                size={20}
                color={Colors.primaryText}
              />
            }
            iconPosition="left"
            iconContainerStyle={styles.buttonIconContainer}
            titleStyle={styles.buttonTitleStyle}
            buttonStyle={styles.buttonStyleTop}
            onPress={showUnitsMenu}
          />

          {/* Choose between dark, light, and default theme via alert menu and update theme */}
          <Button
            title={
            <View
              style={{
                flex: 1,
                marginLeft: 40,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>App Themes</Text>
                <Text style={styles.buttonSubtext}>styling of the app</Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={styles.buttonKey}>
                  {theme === "default"
                    ? "System Default"
                    : theme === "dark"
                      ? "Dark"
                      : "Light"}
                </Text>
                <Ionicons
                  name="chevron-forward-outline"
                  
                  color={Colors.primaryText}
                  size={20}
                />
              </View>
            </View>
            }
            icon={
              <Ionicons
                name="contrast-outline"
                size={20}
                color={Colors.primaryText}
              />
            }
            iconPosition="left"
            iconContainerStyle={styles.buttonIconContainer}
            titleStyle={styles.buttonTitleStyle}
            buttonStyle={styles.buttonStyleMid}
            onPress={showThemesMenu}
          />

          {/* Leads to a screen to choose notification settings in a seperate screen */}
          <Button
            title={
            <View
              style={{
                flex: 1,
                marginLeft: 40,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.buttonText}>Notifications</Text>
                <Text style={styles.buttonSubtext}>recieve reminders</Text>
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
                <Ionicons
                  name="chevron-forward-outline"
                  
                  color={Colors.primaryText}
                  size={20}
                />
              </View>
            </View>
            }
            icon={
              <Ionicons
                name="notifications-outline"
                size={20}
                color={Colors.primaryText}
              />
            }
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
                <Ionicons
                  name="chevron-forward-outline"
                  
                  color={Colors.primaryText}
                  size={20}
                />
              </View>
            </View>
          }
          icon={<Ionicons name="footsteps-outline" size={20} color={Colors.primaryText} />}
          iconPosition="left"
          iconContainerStyle={styles.buttonIconContainer}
          titleStyle={styles.buttonTitleStyle}
          buttonStyle={styles.buttonStyleMid}
          onPress={showWatchMenu}
        />
        */}

      </ScrollView>

      {/* =============== Modal Dropdowns ================================*/}

      {/* unit dropdown */}
      <ModalDropdown
        // options
        data={["Metric", "Imperial"]}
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
        data={["Dark", "Light", "System Default"]}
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
        data={["On", "Off"]}
        visible={watchModalVisible}
        onClose={() => setWatchModalVisible(false)}
        onSelect={(selectedWatch) => {
          if (selectedWatch === "On") {
            setWatch(1);
          } else if (selectedWatch === "Off") {
            setWatch(0);
          }
        }}
      />

      {/* --------------------------------------------------------------------------- */}
      {/* Bottom Navigation */}
      <BottomNavigation />
    </View>
  );
}

