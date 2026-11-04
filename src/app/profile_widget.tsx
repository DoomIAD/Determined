import { router } from "expo-router";

// All of the imports
import { useTheme } from "@/components/theme/GetTheme";
import { useProfileStyles } from "@/components/theme/profileThemes";
import { getSettings, updateSettingsWidgets } from "@/db/settings";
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

export default function WidgetScreen() {
    const { colors: Colors } = useTheme();
    
    const [workoutScreen, setWorkoutScreen] = useState(true);
    const [weightScreen, setWeightScreen] = useState(true);
    const [aiScreen, setAiScreen] = useState(true);
    const [stepsWidget, setStepsWidget] = useState(true);
    const [adviceWidget, setAdviceWidget] = useState(true);

    const styles = useProfileStyles(); // shared styles from GlobalStyles.ts


    // Pulls values from DB and places into above
    useEffect(() => {
        async function loadWidgets() {
            const settings = await getSettings();

            if (!settings) {
                console.log("empty");
                return;
            }

            if (settings.widgets !== null) {
                console.log(settings.widgets);

                const widgets = String(settings.widgets).padStart(5, "0");
                // Checks each index and if ==1 then it saves true, else false
                setWorkoutScreen(widgets[0] === "1");
                setWeightScreen(widgets[1] === "1");
                setAiScreen(widgets[2] === "1");
                setStepsWidget(widgets[3] === "1");
                setAdviceWidget(widgets[4] === "1");
            }
        }

        loadWidgets();
    }, []);
    
    // Sends user back to settings page AND saves SQL table
    const handleSave = async () => {
        // Turns bool into int and then concatonates into a single int
        const widgets = Number(
            `${Number(workoutScreen)}${Number(weightScreen)}${Number(aiScreen)}${Number(stepsWidget)}${Number(adviceWidget)}`
        );

      console.log(`Widgets: ${widgets}`);

      await updateSettingsWidgets(
        widgets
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
                        <Text style={styles.title}>Visible Screens & Widgets</Text>
                    </View>

                    {/* ----------- SCREENS --------------------*/}
                    <Text style={styles.categoryText}>
                        Screens
                    </Text>

                    <View style={styles.row}>
                        {/* Workout Screen */}
                        <Text style={styles.label}>
                            Workout Screen
                        </Text>
                        <Switch
                            value={workoutScreen}
                            onValueChange={setWorkoutScreen}
                            trackColor={{ false: Colors.switchOff, true: Colors.switchOn }}
                            thumbColor={workoutScreen ? Colors.primary : Colors.border}
                            ios_backgroundColor="#3e3e3e"
                        />
                    </View>

                    {/* Weight Screen */}
                    <View style={styles.row}>
                        <Text style={styles.label}>
                            Weight Screen
                        </Text>
                        <Switch
                            value={weightScreen}
                            onValueChange={setWeightScreen}
                            trackColor={{ false: Colors.switchOff, true: Colors.switchOn }}
                            thumbColor={weightScreen ? Colors.primary : Colors.border}
                            ios_backgroundColor="#3e3e3e"
                        />
                    </View>

                    {/* AI Screen */}
                    <View style={styles.row}>
                        <Text style={styles.label}>
                            AI Screen
                        </Text>
                        <Switch
                            value={aiScreen}
                            onValueChange={setAiScreen}
                            trackColor={{ false: Colors.switchOff, true: Colors.switchOn }}
                            thumbColor={aiScreen ? Colors.primary : Colors.border}
                            ios_backgroundColor="#3e3e3e"
                        />
                    </View>

                    {/* ----------- WIDGETS --------------------*/}
                    <Text style={styles.categoryText}>
                        Widgets
                    </Text>

                    {/* Steps Widget */}
                    <View style={styles.row}>
                        <Text style={styles.label}>
                            Steps
                        </Text>
                        <Switch
                            value={stepsWidget}
                            onValueChange={setStepsWidget}
                            trackColor={{ false: Colors.switchOff, true: Colors.switchOn }}
                            thumbColor={stepsWidget ? Colors.primary : Colors.border}
                            ios_backgroundColor="#3e3e3e"
                        />
                    </View>

                    {/* AI Advice Widget */}
                    <View style={styles.row}>
                        <Text style={styles.label}>
                            AI Advice
                        </Text>
                        <Switch
                            value={adviceWidget}
                            onValueChange={setAdviceWidget}
                            trackColor={{ false: Colors.switchOff, true: Colors.switchOn }}
                            thumbColor={adviceWidget ? Colors.primary : Colors.border}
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
