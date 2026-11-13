import { resetPassword } from "@/api/auth";
import { useTheme } from "@/components/theme/GetTheme";
import { useLoginStyles } from "@/components/theme/loginThemes";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import PrimaryButton from "../components/buttons/PrimaryButton";
import FormInput from "../components/forms/FormInput";

export default function passwordResetScreen() {
    const { colors: Colors } = useTheme();

    const styles = useLoginStyles(); // shared styles from GlobalStyles.ts
  
    const [errorMessage, setErrorMessage] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const { email, code } = useLocalSearchParams<{
        email: string;
        code: string;
    }>();

    const [loading, setLoading] = useState(false);

    const handleReset = async () => {
        if (!password || !confirmPassword) {
            setErrorMessage("Please complete all fields.");
            return;
        }

        if (password !== confirmPassword) {
            setErrorMessage("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);
            setErrorMessage("");

            await resetPassword(
                email,
                code,
                password
            );

            router.replace("/login");

        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to reset password."
            );
        } finally {
            setLoading(false);
        }
    };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.brand}>FitFitness</Text>
        <Text style={styles.title}>Reset Password</Text>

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
            title={loading ? "Resetting..." : "Confirm"}
            onPress={handleReset}
            style={styles.loginButton}
            disabled={loading}
        />
      </View>
    </View>
  );
}
