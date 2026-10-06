import { router } from "expo-router";

// DB access
import {
    getUserAttributes,
    updateUserAttributes,
} from "../db/userAttributes";
// All of the imports
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { useEffect, useState } from "react"; // Need for my dropdown menu & DB
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View
} from "react-native";
import PrimaryButton from "../components/buttons/PrimaryButton";
import DatePicker from "../components/forms/DatePicker";
import FormInput from "../components/forms/FormInput";
import ModalDropdown from "../components/forms/ModalDropdown3";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

// --------------------------------------------------------------------------

// NEED TO REPLACE!!!
// Right now it creates new variables, but it should pull from local SQL once implemented
export default function AttributeScreen() {
    const [birthdate, setBirthdate] = useState <Date | null>(null);
    const [weight, setWeight] = useState("");
    const [height, setHeight] = useState("");
    const [gender, setGender] = useState <"male" | "female" | "other">("other");
    const [neckCircumference,setNeckCircumference] = useState("");
    const [waistCircumference,setWaistCircumference] = useState("");

    // Pulls values from DB and places into above
    useEffect(() => {
        async function loadAttributes() {
            const attributes = await getUserAttributes();

            if (!attributes) {
                return;
            }

            if (attributes.birthdate) {
                setBirthdate(new Date(attributes.birthdate));
            }

            setGender(attributes.gender ?? "other");

            setHeight(
                attributes.height_cm !== null
                    ? String(attributes.height_cm)
                    : ""
            );

            setNeckCircumference(
                attributes.neck_circumference !== null
                    ? String(attributes.neck_circumference)
                    : ""
            );

            setWaistCircumference(
                attributes.waist_circumference !== null
                    ? String(attributes.waist_circumference)
                    : ""
            );
        }

        loadAttributes();
    }, []);

    // Sends user back to settings page AND saves SQL table
    const handleSave = async () => {
        console.log(`birthdate: ${birthdate}`);
        console.log(`gender: ${gender}`);
        console.log(`height: ${height}`);
        console.log(`neckCircumference: ${neckCircumference}`);
        console.log(`waistCircumference: ${waistCircumference}`);

        await updateUserAttributes(
            birthdate,
            gender,
            Number(height),
            Number(neckCircumference),
            Number(waistCircumference)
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
                        <Text style={styles.title}>Physical Attributes</Text>
                    </View>

                    {/* Birthdate DatePicker */}
                    <Text style={styles.label}>Birthdate</Text>
                    <DatePicker
                        value={birthdate}
                        onDateChange={(date) => {
                            setBirthdate(date);
                        }}
                    />

                    {/* Gender Dropdown */}
                    <Text style={styles.label}>
                        Gender
                    </Text>
                    {/*Making the values lowercase fixed my bugs with autofill*/}
                    <ModalDropdown
                        data={["Male", "Female", "Other"]}
                        value={gender.charAt(0).toUpperCase() + gender.slice(1)}
                        onSelect={(item) => {
                            setGender(
                                item.toLowerCase() as "male" | "female" | "other"
                            );
                        }}
                    />
                    {/* Weight Text Field */}
                    <Text style={styles.label}>
                        Current Weight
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
                    </View>

                    {/* Height Text Field */}
                    <Text style={styles.label}>
                        Height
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
                    </View>

                    {/* Neck Text Field */}
                    <Text style={styles.label}>
                        Neck Circumference
                    </Text>
                    <View style={styles.nameRow}>
                        <View style={styles.nameField}>
                            <FormInput
                                label=""
                                placeholder="neck circumference"
                                value={neckCircumference}
                                onChangeText={setNeckCircumference}
                            />
                        </View>
                    </View>

                    {/* Waist Text Field */}
                    <Text style={styles.label}>
                        Waist Circumference
                    </Text>
                    <View style={styles.nameRow}>
                        <View style={styles.nameField}>
                            <FormInput
                                label=""
                                placeholder="neck circumference"
                                value={waistCircumference}
                                onChangeText={setWaistCircumference}
                            />
                        </View>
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
