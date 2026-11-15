import { router } from "expo-router";

// DB access
import {
  getGoalWeight,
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
  View,
} from "react-native";
import PrimaryButton from "../components/buttons/PrimaryButton";
import DatePicker from "../components/forms/DatePicker";
import ModalDropdown from "../components/forms/ModalDropdown3";
import { useUser } from "@/context/UserContext";
import { createOrUpdateUserAttributes } from "@/api/userAttributes";
import { getMostRecentWeight } from "@/db/weight_entries";
import * as Network from "expo-network";

// --------------------------------------------------------------------------

// NEED TO REPLACE!!!
// Right now it creates new variables, but it should pull from local SQL once implemented
export default function AttributeScreen() {
  const { colors: Colors } = useTheme();
  const styles = useProfileStyles(); // shared styles from GlobalStyles.ts

  const [birthdate, setBirthdate] = useState<Date | null>(null);
  const [height, setHeight] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "other">("other");
  const [neckCircumference, setNeckCircumference] = useState("");
  const [waistCircumference, setWaistCircumference] = useState("");

  const { user } = useUser();

  // Pulls values from DB and places into above
  useEffect(() => {
    async function loadAttributes() {
    const userId = user?.userId || null;
    if (!userId) {
      console.error("User ID is not available.");
      return;
    }
      const attributes = await getUserAttributes(userId);

      if (!attributes) {
        return;
      }

      if (attributes.birthdate) {
        setBirthdate(new Date(attributes.birthdate));
      }

      setGender(attributes.gender ?? "other");

      setHeight(
        attributes.height_cm !== null ? String(attributes.height_cm) : "",
      );

      setNeckCircumference(
        attributes.neck_circumference !== null
          ? String(attributes.neck_circumference)
          : "",
      );

      setWaistCircumference(
        attributes.waist_circumference !== null
          ? String(attributes.waist_circumference)
          : "",
      );
    }

    loadAttributes();
  }, []);

  // Sends user back to settings page AND saves SQL table and send to backend if online
  const handleSave = async () => {
    const goalWeight = await getGoalWeight();
    console.log("Goal weight:", goalWeight);
    const userId = user?.userId || null;
    if (!userId) {
      console.error("User ID is not available.");
      return;
    }

    const latestEntry = await getMostRecentWeight(userId);
    if (!latestEntry) {
      console.error("No weight entry found for the user.");
      return;
    }
    let formattedBirthdate = "";
    if (birthdate) {
    const dateStr = typeof birthdate === "object" && birthdate instanceof Date 
        ? birthdate.toISOString() 
        : String(birthdate);
        
    formattedBirthdate = dateStr.includes("T") ? dateStr.split("T")[0] : dateStr;
    }

    const weightKg = latestEntry.weightKg;

    const networkState = await Network.getNetworkStateAsync();
    const isOnline =
      networkState.isConnected && networkState.isInternetReachable;

    try {
      if (isOnline) {
        // post data to backend db
        await createOrUpdateUserAttributes({
          userId: userId,
          birthdate: formattedBirthdate,
          gender: gender,
          heightCm: Number(height),
          weightKg: weightKg,
          neckCircumference: Number(neckCircumference),
          waistCircumference: Number(waistCircumference),
          goalWeight: goalWeight !== null ? Number(goalWeight) : 0,
        });

        // save local change as synced
        await updateUserAttributes(
          birthdate,
          gender,
          Number(height),
          weightKg,
          Number(neckCircumference),
          Number(waistCircumference),
          1, // set to synced
        );
      } else {
        // save local change as not synced
        await updateUserAttributes(
          birthdate,
          gender,
          Number(height),
          weightKg,
          Number(neckCircumference),
          Number(waistCircumference),
          0, // set to not synced
        );
      }
    } catch (error) {
      console.error("Failed to update online", error);
      // save local change as not synced
        await updateUserAttributes(
          birthdate,
          gender,
          Number(height),
          weightKg,
          Number(neckCircumference),
          Number(waistCircumference),
          0, // set to not synced
        );
    }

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
