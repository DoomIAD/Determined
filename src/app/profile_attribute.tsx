import { router } from "expo-router";

// DB access
import {
  getUserAttributes,
  getUserId,
  updateUserAttributes,
  type Gender,
} from "../db/userAttributes";
// All of the imports
import { useProfileStyles } from "@/components/theme/profileThemes";
import CircumferenceInput from "@/components/unitLocalization/CircumferenceInput";
import HeightInput from "@/components/unitLocalization/HeightInput";
import { getMostRecentWeight } from "@/db/weight_entries";
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { useEffect, useState } from "react"; // Need for my dropdown menu & DB
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    View,
} from "react-native";
import PrimaryButton from "../components/buttons/PrimaryButton";
import DatePicker from "../components/forms/DatePicker";
import ModalDropdown from "../components/forms/ModalDropdown3";

// --------------------------------------------------------------------------

export default function AttributeScreen() {
  const styles = useProfileStyles(); // shared styles from GlobalStyles.ts

  const [birthdate, setBirthdate] = useState<Date | null>(null);
  const [height, setHeight] = useState("");
  const [gender, setGender] = useState<Gender>("other");
  const [neckCircumference, setNeckCircumference] = useState("");
  const [waistCircumference, setWaistCircumference] = useState("");

  // Pulls values from DB and places into above
  useEffect(() => {
    let isActive = true;

    async function loadAttributes() {
      try {
        const userId = await getUserId();
        if (userId === null) {
          console.error("User ID is not available.");
          return;
        }

        const attributes = await getUserAttributes(userId);
        if (!attributes || !isActive) {
          return;
        }

        if (attributes.birthdate) {
          const [year, month, day] = attributes.birthdate
            .split("-")
            .map(Number);
          setBirthdate(new Date(year, month - 1, day));
        }

        setGender(attributes.gender ?? "other");

        setHeight(
          attributes.height_cm !== null ? String(attributes.height_cm) : "",
        );

        setNeckCircumference(
          attributes.neck_circumference_cm !== null
            ? String(attributes.neck_circumference_cm)
            : "",
        );

        setWaistCircumference(
          attributes.waist_circumference_cm !== null
            ? String(attributes.waist_circumference_cm)
            : "",
        );
      } catch (error) {
        console.error("Failed to load user attributes:", error);
      }
    }

    void loadAttributes();

    return () => {
      isActive = false;
    };
  }, []);

  // Save the attributes locally and return to the profile screen.
  const handleSave = async () => {
    const measurements = [height, neckCircumference, waistCircumference].map(
      (value) => (value.trim() === "" ? null : Number(value)),
    );
    if (
      measurements.some(
        (value) => value !== null && (!Number.isFinite(value) || value <= 0),
      )
    ) {
      Alert.alert(
        "Invalid measurements",
        "Enter positive measurements or leave the field blank.",
      );
      return;
    }

    try {
      const userId = await getUserId();
      if (userId === null) {
        Alert.alert("Unable to save", "User ID is not available.");
        return;
      }

      const latestEntry = await getMostRecentWeight(userId);
      await updateUserAttributes(
        birthdate,
        gender,
        measurements[0],
        latestEntry?.weightKg ?? null,
        measurements[1],
        measurements[2],
        0,
      );
      router.push("/profile");
    } catch (error) {
      console.error("Failed to save user attributes:", error);
      Alert.alert("Unable to save", "Please try again.");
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
            <Pressable style={styles.backButton} onPress={() => router.back()}>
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
          <Text style={styles.label}>Gender</Text>
          {/*Making the values lowercase fixed my bugs with autofill*/}
          <ModalDropdown
            data={["Male", "Female", "Other"]}
            value={gender.charAt(0).toUpperCase() + gender.slice(1)}
            onSelect={(item) => {
              setGender(item.toLowerCase() as "male" | "female" | "other");
            }}
          />

          {/* Height Text Field */}
          <Text style={styles.label}>Height</Text>
          <View style={styles.nameRow}>
            <View style={styles.nameField}>
              <HeightInput height={height} setHeight={setHeight} />
            </View>
          </View>

          {/* Neck Text Field */}
          <Text style={styles.label}>Neck Circumference</Text>
          <View style={styles.nameRow}>
            <View style={styles.nameField}>
              <CircumferenceInput
                circumferance={neckCircumference}
                setCircumference={setNeckCircumference}
              />
            </View>
          </View>

          {/* Waist Text Field */}
          <Text style={styles.label}>Waist Circumference</Text>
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
        <PrimaryButton title="Save" onPress={handleSave} />
      </View>
    </KeyboardAvoidingView>
  );
}
