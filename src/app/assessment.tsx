import { router } from "expo-router";

// All of the imports
import { useTheme } from "@/components/theme/GetTheme";
import { useLoginStyles } from "@/components/theme/loginThemes";
import HeightInput from "@/components/unitLocalization/HeightInput";
import { updateSettingsUnits } from "@/db/settings";
import { setUserId, updateUserAttributes } from "@/db/userAttributes";
import { setWeight } from "@/db/weight_entries";
import { useState } from "react"; // Need for my dropdown menu
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    View
} from "react-native";
import PrimaryButton from "../components/buttons/PrimaryButton";
import DatePicker from "../components/forms/DatePicker";
import FormInput from "../components/forms/FormInput";
import ModalDropdown from "../components/forms/ModalDropdown";
import { useUser } from "../context/UserContext";
import { createOrUpdateUserAttributes } from "@/api/userAttributes";
// --------------------------------------------------------------------------

// Removed the values and form validation just moves to home screen
export default function AssessmentScreen() {
    const { colors: Colors } = useTheme();
    const styles = useLoginStyles(); // shared styles from GlobalStyles.ts
    
    const [error, setError] = useState("");

    const [birthdate, setBirthdate] = useState <Date | null>(null);
    const [weightNew, setWeightNew] = useState("");
    const [height, setHeight] = useState("");
    const [gender, setGender] = useState<"male" | "female" | "other" | null>(null);
    const [unit, setUnit] = useState <"metric" | "imperial">("imperial");
    const [goal,setGoal] = useState("");

    const handleUnitChange = (u: "metric" | "imperial") => {
        updateSettingsUnits(u);
    };
    const { user } = useUser();
    const userId = user?.userId || null;


    const handleSignUp = async () => {
        console.log("User ID:", userId);
        if (!(Number(weightNew) > 0)) {
            setError("Weight must be greater than 0.");
            return;
        } else if (userId === null) {
            setError("Unable to find user.");
            return;
        } else if (!(Number(height) > 0)) {
            setError("Height must be greater than 0.");
            return;
        } else if (birthdate === null) {
            setError("Please select a birthdate.");
            return;
        } else if (gender === null) {
            setError("Please select a gender.");
            return;
        } else if (goal === null || goal === "") {
            setError("Please select a fitness goal.");
            return;
        }

        await setUserId(userId);

        // Convert the typed weight to kg before storing
        const weightKg = unit === "imperial" ? Number(weightNew) * 0.45359237 : Number(weightNew);
        await setWeight({ userId: userId, weightKg: weightKg });


        await updateUserAttributes(
            birthdate,
            gender,
            Number(height),
            weightKg,
            null,
            null,
        );

        await updateSettingsUnits(unit); // makes sure the default is saved too

        try {
            await createOrUpdateUserAttributes({
                userId: userId,
                birthdate: birthdate.toISOString().split("T")[0], 
                gender: gender,
                heightCm: Number(height),
                weightKg: weightKg,
                neckCircumference: 0,
                waistCircumference: 0,
                goalWeight: 0,
            });
        } catch (error) {
            console.error("Error", error);

        }



        setError("");
        router.replace("/home")
    };

    const handleSkip = async () => {
        router.replace("/home")

    }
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
                        value={birthdate}
                        onDateChange={(date) => {
                            setBirthdate(date);
                        }}
                    />

                    {/* Gender Dropdown */}
                    <Text style={styles.label}>
                        What is Your Gender?
                    </Text>
                    <ModalDropdown
                        data={["Male", "Female", "Other"]}
                        onSelect={(item) => {
                            setGender(
                                item.toLowerCase() as "male" | "female" | "other"
                            );
                        }}
                    />

                    {/* Units */}
                    <Text style={styles.label}>
                        What is your preferred unit system?
                    </Text>

                    <View style={styles.nameRow}>
                        {/* Imperial button */}
                        <View style={styles.nameField}>
                            <PrimaryButton
                                title="Imperial"
                                onPress={() => {
                                    setUnit("imperial");
                                    handleUnitChange("imperial");
                                }}
                                // If imperial, primary color, else secondary color
                                style = {
                                    unit === "imperial"
                                    ? styles.primaryButton
                                    : styles.secondaryButton
                                }
                            />
                        </View>
                        {/* Metric button */}
                        <View style={styles.nameField}>
                            <PrimaryButton
                                title="Metric"
                                onPress={() => {
                                    setUnit("metric");
                                    handleUnitChange("metric");
                                }}
                                // If metric, primary color, else secondary color
                                style = {
                                    unit === "metric"
                                        ? styles.primaryButton
                                        : styles.secondaryButton
                                }
                            />
                        </View>
                    </View>

                    {/* Weight Text Field */}
                    <Text style={styles.label}>
                        What is your Weight?
                    </Text>
                    <View style={styles.nameRow}>
                        <View style={styles.nameField}>
                            <FormInput
                                label=""
                                placeholder="Weight"
                                value={weightNew}
                                onChangeText={setWeightNew}
                                keyboardType="decimal-pad"
                            />
                        </View>
                    </View>

                    {/* Height Text Field  */}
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
                            setGoal(item.toLowerCase().trim())
                        }}
                    />

                    {error ? <Text style={{ color: Colors.warning }}>{error}</Text> : null}

                    {/* Primary action */}
                    <PrimaryButton
                        title="Sign Up"
                        onPress={handleSignUp}
                        style={styles.signUpButton}
                    />

                    {/* Primary action */}
                    <PrimaryButton
                        title="Skip"
                        onPress={handleSkip}
                        style={styles.signUpButton}
                    />

                </View>

            </ScrollView>
        </KeyboardAvoidingView>
    );
}

