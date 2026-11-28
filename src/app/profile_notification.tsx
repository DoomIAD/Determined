import { router } from "expo-router";

// All of the imports
import { disableWeightReminder, enableWeightReminder } from "@/components/notis/weightNotification";
import { clearWorkoutReminders, syncWorkoutReminders } from "@/components/notis/workoutReminder";
import { useTheme } from "@/components/theme/GetTheme";
import { useProfileStyles } from "@/components/theme/profileThemes";
import { getSettings, updateSettingsNotifications } from "@/db/settings";
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { useEffect, useState } from "react"; // Need for my dropdown menu
import {
    Alert,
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
        try {
            let workoutOn = workoutReminder;
            let weightOn = weightReminder;
            const encode = () => Number(`${+workoutOn}${+weightOn}${+aiAdvice}`);

            await updateSettingsNotifications(encode());
            const check = await getSettings();
            console.log('wrote', encode(), 'settings row:', JSON.stringify(check));

            const workoutResult = await syncWorkoutReminders();
            console.log('workout sync', workoutResult);
            if (workoutOn && !workoutResult.ok) {
            Alert.alert(workoutResult.message);
            workoutOn = false;
            setWorkoutReminder(false);
            await clearWorkoutReminders();
            }

            if (weightOn) {
            const r = await enableWeightReminder();
            console.log('weight enable', r);
            if (!r.ok) {
                Alert.alert(r.message);
                weightOn = false;
                setWeightReminder(false);
            }
            } else {
            await disableWeightReminder();
            }

            if (workoutOn !== workoutReminder || weightOn !== weightReminder) {
            await updateSettingsNotifications(encode());
            return;
            }
            router.push("/profile");
        } catch (e) {
            console.warn('handleSave failed', e);
            Alert.alert('Could not save notification settings.');
        }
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

