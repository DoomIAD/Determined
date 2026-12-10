import { router } from "expo-router";
import { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    View,
} from "react-native";

// Theme and styles
import { useTheme } from "@/components/theme/GetTheme";
import { useLoginStyles } from "@/components/theme/globalStyles";

// Inputs and components
import HeightInput from "@/components/unitLocalization/HeightInput";
import PrimaryButton from "../components/buttons/PrimaryButton";
import DatePicker from "../components/forms/DatePicker";
import ModalDropdown from "../components/forms/ModalDropdown3";

// Database functions
import { updateSettingsUnits } from "@/db/settings";
import { setUserId, updateUserAttributes } from "@/db/userAttributes";

// Context
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AssessmentScreen() {
    const { colors: Colors } = useTheme();
    const styles = useLoginStyles();

    const [error, setError] = useState("");

    const [birthdate, setBirthdate] = useState<Date | null>(null);
    const [height, setHeight] = useState("");
    const [gender, setGender] = useState<
        "male" | "female" | "other" | null
    >(null);

    const [unit, setUnit] = useState<"metric" | "imperial">("imperial");
    const [saving, setSaving] = useState(false);

    const handleSignUp = async () => {
        if (saving) return;

        setError("");

        // Validate height (HeightInput stores centimeters)
        const heightCm = Number(height);

        if (height.trim() === "" || !Number.isFinite(heightCm) || heightCm <= 0) {
            setError("Please enter a valid height.");
            return;
        }

        if (birthdate === null) {
            setError("Please select a birthdate.");
            return;
        }

        if (gender === null) {
            setError("Please select a gender.");
            return;
        }

        setSaving(true);

        try {
            await setUserId(1);

            // Save profile attributes.
            // HeightInput already converts both unit systems to centimeters.
            // Weight and circumference values are not collected here.
            // synced = 0 means the local change is pending synchronization.
            await updateUserAttributes(
                birthdate,
                gender,
                heightCm,
                null,
                null,
                null,
                0
            );

            // Save the user's preferred unit system
            await updateSettingsUnits(unit);

            // Mark assessment as completed
            await AsyncStorage.setItem("assessmentCompleted", "true");

            // Navigate only after all saves succeed
            router.replace("/home");
        } catch (err) {
            console.error("Error saving assessment:", err);
            setError("Unable to save your information. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.keyboardView}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.content}>
                    <Text style={styles.title}>
                        Getting Started
                    </Text>

                    {/* Birthdate */}
                    <Text style={styles.label}>
                        When is Your Birthdate?
                    </Text>

                    <DatePicker
                        value={birthdate}
                        onDateChange={setBirthdate}
                    />

                    {/* Gender */}
                    <Text style={styles.label}>
                        What is Your Gender?
                    </Text>

                    <ModalDropdown
                        data={["Male", "Female", "Other"]}
                        value={
                            gender
                                ? gender.charAt(0).toUpperCase() + gender.slice(1)
                                : null
                        }
                        onSelect={(item) => {
                            setGender(
                                item.toLowerCase() as
                                    "male" | "female" | "other"
                            );
                        }}
                    />

                    {/* Units */}
                    <Text style={styles.label}>
                        What is your preferred unit system?
                    </Text>

                    <View style={styles.nameRow}>
                        <View style={styles.nameField}>
                            <PrimaryButton
                                title="Imperial"
                                onPress={() => setUnit("imperial")}
                                style={
                                    unit === "imperial"
                                        ? styles.primaryButton
                                        : styles.secondaryButton
                                }
                            />
                        </View>

                        <View style={styles.nameField}>
                            <PrimaryButton
                                title="Metric"
                                onPress={() => setUnit("metric")}
                                style={
                                    unit === "metric"
                                        ? styles.primaryButton
                                        : styles.secondaryButton
                                }
                            />
                        </View>
                    </View>

                    {/* Height */}
                    <Text style={styles.label}>
                        What is your Height?
                    </Text>

                    <View style={styles.nameRow}>
                        <View style={styles.nameField}>
                            <HeightInput
                                height={height}
                                setHeight={setHeight}
                                unit={unit}
                            />
                        </View>
                    </View>

                    {/* Error */}
                    {error ? (
                        <Text style={{ color: Colors.warning }}>
                            {error}
                        </Text>
                    ) : null}

                    {/* Submit */}
                    <PrimaryButton
                        title={saving ? "Saving..." : "Sign Up"}
                        onPress={handleSignUp}
                        style={styles.signUpButton}
                    />
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}