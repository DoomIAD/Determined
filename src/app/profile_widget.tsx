import { router } from "expo-router";

// All of the imports
import { useState } from "react"; // Need for my dropdown menu
import {
    KeyboardAvoidingView,
    Platform,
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
export default function AssessmentScreen() {
    const [workoutScreen, setWorkoutScreen] = useState(true);
    const [weightScreen, setWeightScreen] = useState(true);
    const [aiScreen, setAiScreen] = useState(true);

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
                    {/* Attributes heading */}
                    <Text style={styles.title}>
                        Disable Screens & Widgets
                    </Text>

                    {/* Workout Screen */}
                    <Text style={styles.label}>
                        Workout Screen
                    </Text>
                    <Switch
                        value={workoutScreen}
                        onValueChange={setWorkoutScreen}
                        trackColor={{ false: '#767577', true: '#81b0ff' }}
                        thumbColor={workoutScreen ? '#007AFF' : '#f4f3f4'}
                        ios_backgroundColor="#3e3e3e"
                    />

                    {/* Weight Screen */}
                    <Text style={styles.label}>
                        Weight Screen
                    </Text>
                    <Switch
                        value={weightScreen}
                        onValueChange={setWeightScreen}
                        trackColor={{ false: '#767577', true: '#81b0ff' }}
                        thumbColor={weightScreen ? '#007AFF' : '#f4f3f4'}
                        ios_backgroundColor="#3e3e3e"
                    />

                    {/* AI Screen */}
                    <Text style={styles.label}>
                        AI Screen
                    </Text>
                    <Switch
                        value={aiScreen}
                        onValueChange={setAiScreen}
                        trackColor={{ false: '#767577', true: '#81b0ff' }}
                        thumbColor={aiScreen ? '#007AFF' : '#f4f3f4'}
                        ios_backgroundColor="#3e3e3e"
                    />

                    {/* Primary action */}
                    <PrimaryButton
                        title="Save"
                        onPress={handleSave}
                        style={styles.signUpButton}
                    />

                </View>
            </ScrollView>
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
        justifyContent: "center",
        paddingVertical: Layout.spacingXl,
    },

    // Main content container.
    content: {
        paddingHorizontal: Layout.screenPadding,
    },

    // Main heading.
    title: {
        textAlign: "center",
        color: Colors.textPrimary,
        fontSize: 30,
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
});
