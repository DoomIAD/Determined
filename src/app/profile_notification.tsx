import { router } from "expo-router";

// All of the imports
import { useTheme } from "@/components/theme/GetTheme";
import { useProfileStyles } from "@/components/theme/profileThemes";
import { getSettings, updateSettingsNotifications } from "@/db/settings";
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { useEffect, useState } from "react"; // Need for my dropdown menu
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Switch,
    Text,
    View
} from "react-native";
import PrimaryButton from "../components/buttons/PrimaryButton";

// --------------------------------------------------------------------------

export default function NotificationScreen() {
    const { colors: Colors } = useTheme();
    const styles = useProfileStyles(); // shared styles from GlobalStyles.ts
    
    const [workoutReminder, setWorkoutReminder] = useState(false);
    const [weightReminder, setWeightReminder] = useState(false);
    const [aiAdvice, setAiAdvice] = useState(false);

    // Pulls values from DB and places into above
    useEffect(() => {
        async function loadNotifications() {
            const settings = await getSettings();

            if (!settings) {
                console.log("empty");
                return;
            }

            if (settings.notifications !== null) {
                console.log(settings.notifications);

                const widgets = String(settings.notifications).padStart(3, "0");
                // Checks each index and if ==1 then it saves true, else false
                setWorkoutReminder(widgets[0] === "1");
                setWeightReminder(widgets[1] === "1");
                setAiAdvice(widgets[2] === "1");
            }
        }

        loadNotifications();
    }, []);
    
    // Sends user back to settings page AND saves SQL table
    const handleSave = async () => {
        // Turns bool into int and then concatonates into a single int
        const notifications = Number(
            `${Number(workoutReminder)}${Number(weightReminder)}${Number(aiAdvice)}`
        );

      console.log(`notifications: ${notifications}`);

      await updateSettingsNotifications(
        notifications
      );
      router.push("/profile");
    };
    
    return (
        // KeyboardAvoidingView helps prevent the keyboard from covering
        // text fields on mobile devices.
        <KeyboardAvoidingView
            style={styles.keyboardView}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            {/* ScrollView ensures the form remains usable on smaller screens. */}
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >

                <View style={styles.content}>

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
                        <Text style={styles.title}>Notifications</Text>
                    </View>

                    {/* Workout Dropdown */}
                    <View style={styles.row}>
                        <Text style={styles.label}>
                            Workout Reminder Notifications
                        </Text>
                        <Switch
                            value={workoutReminder}
                            onValueChange={setWorkoutReminder}
                            trackColor={{ false: Colors.switchOff, true: Colors.switchOn }}
                            thumbColor={workoutReminder ? Colors.primary : Colors.border}
                            ios_backgroundColor="#3e3e3e"
                        />
                    </View>

                    {/* Weight Dropdown */}
                    <View style={styles.row}>
                        <Text style={styles.label}>
                            Weight Checkin Reminder Notifications
                        </Text>
                        <Switch
                            value={weightReminder}
                            onValueChange={setWeightReminder}
                            trackColor={{ false: Colors.switchOff, true: Colors.switchOn }}
                            thumbColor={weightReminder ? Colors.primary : Colors.border}
                            ios_backgroundColor="#3e3e3e"
                        />
                    </View>

                    {/* AI Coach Dropdown */}
                    <View style={styles.row}>
                        <Text style={styles.label}>
                            AI Coach Notifications
                        </Text>
                        <Switch
                            value={aiAdvice}
                            onValueChange={setAiAdvice}
                            trackColor={{ false: Colors.switchOff, true: Colors.switchOn }}
                            thumbColor={aiAdvice ? Colors.primary : Colors.border}
                            ios_backgroundColor="#3e3e3e"
                        />
                    </View>
                </View>
            </ScrollView>

            {/* Primary action */}
            <View style={styles.buttonContainer}>
                <PrimaryButton
                    title="Save"
                    onPress={handleSave}
                />
            </View>
        
        </KeyboardAvoidingView>
    );
}

