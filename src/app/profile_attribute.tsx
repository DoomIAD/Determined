import { router } from "expo-router";

// DB access
import {
    getUserAttributes,
    updateUserAttributes,
} from "../db/userAttributes";
// All of the imports
import { useTheme } from "@/components/theme/GetTheme";
import { useProfileStyles } from "@/components/theme/profileThemes";
import CircumferenceInput from "@/components/unitLocalization/CircumferenceInput";
import HeightInput from "@/components/unitLocalization/HeightInput";
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { useEffect, useState } from "react"; // Need for my dropdown menu & DB
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    View
} from "react-native";
import PrimaryButton from "../components/buttons/PrimaryButton";
import DatePicker from "../components/forms/DatePicker";
import ModalDropdown from "../components/forms/ModalDropdown3";

// --------------------------------------------------------------------------

// NEED TO REPLACE!!!
// Right now it creates new variables, but it should pull from local SQL once implemented
export default function AttributeScreen() {
    const { colors: Colors } = useTheme();
    const styles = useProfileStyles(); // shared styles from GlobalStyles.ts
    
    const [birthdate, setBirthdate] = useState <Date | null>(null);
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

                    {/* Height Text Field */}
                    <Text style={styles.label}>
                        Height
                    </Text>
                    <View style={styles.nameRow}>
                        <View style={styles.nameField}>
                            <HeightInput
                                height={height}
                                setHeight={setHeight}
                            />
                        </View>
                    </View>

                    {/* Neck Text Field */}
                    <Text style={styles.label}>
                        Neck Circumference
                    </Text>
                    <View style={styles.nameRow}>
                        <View style={styles.nameField}>
                            <CircumferenceInput
                                circumferance={neckCircumference}
                                setCircumference={setNeckCircumference}
                            />
                        </View>
                    </View>

                    {/* Waist Text Field */}
                    <Text style={styles.label}>
                        Waist Circumference
                    </Text>
                    <View style={styles.nameRow}>
                        <View style={styles.nameField}>
                            <CircumferenceInput
                                circumferance={waistCircumference}
                                setCircumference={setWaistCircumference}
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

