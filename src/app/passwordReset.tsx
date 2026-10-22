import { useGlobalStyles } from "@/components/theme/GlobalStyles";
import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import PrimaryButton from "../components/buttons/PrimaryButton";
import FormInput from "../components/forms/FormInput";

export default function passwordResetScreen() {
    const styles = useGlobalStyles(); // shared styles from GlobalStyles.ts
  
    const [errorMessage, setErrorMessage] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleReset = () => {
        // Make sure the required fields contain something before continuing.
        if (!password || !confirmPassword) {
            setErrorMessage("Please complete all fields.");
            return;
        }
        // Make sure both password fields contain the same value.
        if (password !== confirmPassword) {
            setErrorMessage("Passwords do not match.");
            return;
        }
        // Clear any previous error message after validation succeeds.
        setErrorMessage("");

        router.push("/login");
    };

  return (
    <View style={styles.loginContainer}>
      <View style={styles.content}>
        <Text style={styles.brand}>FitFitness</Text>
        <Text style={styles.loginTitle}>Reset Password</Text>

        <FormInput
            label="Password"
            placeholder="Enter password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
        />
        <FormInput
            label="Confirm Password"
            placeholder="Confirm password"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
        />

        {/* Only display the error message when validation fails. */}
        {errorMessage ? (
        <Text style={styles.errorText}>{errorMessage}</Text>
        ) : null}

        <PrimaryButton
            title="Confirm"
            onPress={handleReset}
            style={styles.loginButton}    
        />
      </View>
    </View>
  );
}
