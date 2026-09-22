import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import PrimaryButton from "../components/buttons/PrimaryButton";
import FormInput from "../components/forms/FormInput";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

export default function passwordResetScreen() {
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
            title="Confirm"
            onPress={handleReset}
            style={styles.loginButton}    
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
  },

  content: {
    paddingHorizontal: Layout.screenPadding,
  },

  brand: {
    textAlign: "center",
    color: Colors.primary,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: Layout.spacingLg,
  },

  welcome: {
    textAlign: "center",
    color: Colors.textSecondary,
    marginBottom: Layout.spacingSm,
  },

  title: {
    textAlign: "center",
    fontSize: 30,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: Layout.spacingXl,
  },

  forgotPassword: {
    textAlign: "right",
    color: Colors.primary,
    marginBottom: Layout.spacingLg,
  },

  loginButton: {
    marginTop: Layout.spacingSm,
  },

  signUpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: Layout.spacingLg,
  },

  accountText: {
    color: Colors.textSecondary,
  },

  signUpText: {
    color: Colors.primary,
    fontWeight: "600",
  },
// Validation message shown when the form cannot continue.
  errorText: {
    color: Colors.error,
    fontSize: 14,
    marginBottom: Layout.spacingMd,
  },
});