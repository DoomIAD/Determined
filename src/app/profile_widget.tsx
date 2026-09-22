import { router } from "expo-router";

// All of the imports
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { useState } from "react"; // Need for my dropdown menu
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

// NEED TO REPLACE!!!
// Right now it creates new variables, but it should pull from local SQL once implemented
export default function WidgetScreen() {
    const [workoutScreen, setWorkoutScreen] = useState(true);
    const [weightScreen, setWeightScreen] = useState(true);
    const [aiScreen, setAiScreen] = useState(true);
    const [stepsWidget, setStepsWidget] = useState(true);
    const [adviceWidget, setAdviceWidget] = useState(true);

    // Sends user back to settings page, but needs to save when SQL implemented
    const handleSave = () => {
        router.push("/profile");
        // Need to save new values to SQL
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
                            trackColor={{ false: Colors.primaryLight, true: Colors.primaryLight2 }}
                            thumbColor={workoutScreen ? Colors.primary : Colors.primaryLight3}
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
                            trackColor={{ false: Colors.primaryLight, true: Colors.primaryLight2 }}
                            thumbColor={weightScreen ? Colors.primary : Colors.primaryLight3}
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
                            trackColor={{ false: Colors.primaryLight, true: Colors.primaryLight2 }}
                            thumbColor={aiScreen ? Colors.primary : Colors.primaryLight3}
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
                            trackColor={{ false: Colors.primaryLight, true: Colors.primaryLight2 }}
                            thumbColor={stepsWidget ? Colors.primary : Colors.primaryLight3}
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
                            trackColor={{ false: Colors.primaryLight, true: Colors.primaryLight2 }}
                            thumbColor={adviceWidget ? Colors.primary : Colors.primaryLight3}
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
        paddingHorizontal: Layout.screenPadding,
        paddingBottom: Layout.spacingXl,
        paddingTop: Layout.spacingSm,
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
    categoryText: {
        paddingTop: 10,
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
