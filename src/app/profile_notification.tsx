import { router } from "expo-router";

// All of the imports
import { getSettings, updateSettingsNotifications } from "@/db/settings";
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { useEffect, useState } from "react"; // Need for my dropdown menu
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View,
} from "react-native";
import PrimaryButton from "../components/buttons/PrimaryButton";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

// --------------------------------------------------------------------------

export default function NotificationScreen() {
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
                            trackColor={{ false: Colors.primaryLight, true: Colors.primaryLight2 }}
                            thumbColor={workoutReminder ? Colors.primary : Colors.primaryLight3}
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
                            trackColor={{ false: Colors.primaryLight, true: Colors.primaryLight2 }}
                            thumbColor={weightReminder ? Colors.primary : Colors.primaryLight3}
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
                            trackColor={{ false: Colors.primaryLight, true: Colors.primaryLight2 }}
                            thumbColor={aiAdvice ? Colors.primary : Colors.primaryLight3}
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


// ---------------------------------------------------------

const styles = StyleSheet.create({
    // Fills the available device screen.
    keyboardView: {
        flex: 1,
        backgroundColor: Colors.background,
    },

    // Keeps content vertically centered when space allows,
    // while still allowing the screen to scroll when needed.
    scrollContent: {
        flexGrow: 1,
        justifyContent: "flex-start",
        paddingVertical: Layout.spacingXl,
    },

    // Main content container.
    content: {
        paddingHorizontal: Layout.screenPadding,
    },

    // Main heading.
    title: {
        paddingTop: 38,
        textAlign: "center",
        color: Colors.textPrimary,
        fontSize: 25,
        fontWeight: "700",
        marginBottom: Layout.spacingXl,
    },

    // Dropdown button.
    dropdownButton: {
        borderWidth: 1,
        borderColor: Colors.textSecondary,
        borderRadius: 8,
        padding: 15,
        marginBottom: 20,
    },

    // Text displayed inside the dropdown button.
    dropdownButtonText: {
        color: Colors.textPrimary,
        fontSize: 16,
    },
    // Space above the primary button.
    signUpButton: {
        marginTop: Layout.spacingSm,
    },
    label: {
        color: Colors.textPrimary,
        fontSize: 16,
        marginBottom: Layout.spacingSm,
    },
    // Makes the rows work and fill the space for weight/height
    nameRow: {
        flexDirection: "row",
        width: "100%",
        gap: 0,
    },
    nameField: {
        flex: 1,
        minWidth: 0,
    },
    primaryButton: {
        backgroundColor: Colors.primary,
    },

    secondaryButton: {
        backgroundColor: Colors.secondary,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
    },
          // Taken from showDetailedWorkout.tsx
    backIcon: {
        color: Colors.primary,
        marginRight: 8,
        alignSelf: "center",
    },
        titleBar: {
        marginTop: 5,
        width: '100%',
        height: 100,
        flexDirection: 'row',
        alignItems: 'center',
    },
    backButton: {
        paddingTop: 12,
        left: 5,
    },
    buttonContainer: {
        paddingHorizontal: Layout.screenPadding,
        paddingBottom: 50,
    },
});
