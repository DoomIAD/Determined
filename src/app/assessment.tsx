import { router } from "expo-router";

// All of the imports
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
    Modal,
    TouchableOpacity,
    FlatList,
} from "react-native";
import { useState } from "react"; // Need for my dropdown menu
import PrimaryButton from "../components/buttons/PrimaryButton";
import DatePicker from "../components/forms/DatePicker";
import FormInput from "../components/forms/FormInput";
import ModalDropdown from "../components/forms/ModalDropdown";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

// --------------------------------------------------------------------------

// Removed the values and form validation just moves to home screen
export default function AssessmentScreen() {
    const [birthdate, setBirthdate] = useState <Date | null>(null);
    const [weight, setWeight] = useState("");
    const [height, setHeight] = useState("");
    const [gender, setGender] = useState <"male" | "female" | "other">("other");
    const [weightUnit, setWeightUnit] = useState <"metric" | "imperial">("imperial");
    const [heightUnit, setHeightUnit] = useState <"metric" | "imperial">("imperial");
    const [goal,setGoal] = useState("");


    const handleSignUp = () => {
        router.push("/home");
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
                    {/* Assessment heading */}
                    <Text style={styles.title}>
                        Getting Started
                    </Text>


                    {/* Birthdate DatePicker */}
                    <Text style={styles.label}>When is Your Birthdate?</Text>
                    <DatePicker
                        onDateChange={(date) => {
                            setBirthdate(date);
                            console.log("Birthdate:", date);
                        }}
                    />

                    {/* Gender Dropdown */}
                    <Text style={styles.label}>
                        What is Your Gender?
                    </Text>
                    <ModalDropdown
                        data={[
                            "Male",
                            "Female",
                            "Other",
                        ]}
                        onSelect={(item) => {
                            setGender(item.toLowerCase())
                            console.log("Selected:", item)
                        }}
                    />

                    {/* Weight Text Field + 2 Buttons */}
                    <Text style={styles.label}>
                        What is your Weight?
                    </Text>
                    <View style={styles.nameRow}>
                        <View style={styles.nameField}>
                            <FormInput
                                label=""
                                placeholder="Weight"
                                value={weight}
                                onChangeText={setWeight}
                            />
                        </View>
                        {/* Lb weight button */}
                        <View style={styles.nameField}>
                            <PrimaryButton
                                title="Lb"
                                onPress={() => {
                                    console.log("Lb")
                                    setWeightUnit("imperial")
                                }}
                                // If imperial, primary color, else secondary color
                                style = {
                                    weightUnit === "imperial"
                                    ? styles.primaryButton
                                    : styles.secondaryButton
                                }
                            />
                        </View>
                        {/* Kg weight button */}
                        <View style={styles.nameField}>
                            <PrimaryButton
                                title="Kg"
                                onPress={() => {
                                    console.log("Kg")
                                    setWeightUnit("metric")
                                }}
                                // If metric, primary color, else secondary color
                                style = {
                                    weightUnit === "metric"
                                        ? styles.primaryButton
                                        : styles.secondaryButton
                                }
                            />
                        </View>
                    </View>

                    {/* Height Text Field + 2 Buttons */}
                    <Text style={styles.label}>
                        What is your Height?
                    </Text>
                    <View style={styles.nameRow}>
                        <View style={styles.nameField}>
                            <FormInput
                                label=""
                                placeholder="Height"
                                value={height}
                                onChangeText={setHeight}
                            />
                        </View>
                        {/* Ft Height button */}
                        <View style={styles.nameField}>
                            <PrimaryButton
                                title="Ft"
                                onPress={() => {
                                    console.log("Ft")
                                    setHeightUnit("imperial")
                                }}
                                style = {
                                    heightUnit === "imperial"
                                        ? styles.primaryButton
                                        : styles.secondaryButton
                                }
                            />
                        </View>
                        {/* Meters height button */}
                        <View style={styles.nameField}>
                            <PrimaryButton
                                title="M"
                                onPress={() => {
                                    console.log("Meters")
                                    setHeightUnit("metric")
                                }}
                                style = {
                                    heightUnit === "metric"
                                        ? styles.primaryButton
                                        : styles.secondaryButton
                                }
                            />
                        </View>
                    </View>

                    {/* Fitness Goal Dropdown */}
                    <Text style={styles.label}>
                        What is Your Fitness Goal?
                    </Text>
                    <ModalDropdown
                        data={[
                            "Lose Weight",
                            "Build Muscle",
                            "Staying Healthy",
                        ]}
                        onSelect={(item) => {
                            console.log("Selected:", item);
                            setGoal(item.toLowerCase().trim())
                        }}
                    />

                    {/* Primary action */}
                    <PrimaryButton
                        title="Sign Up"
                        onPress={handleSignUp}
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
