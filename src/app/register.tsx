import { useState } from "react";
import { router } from "expo-router";

// Basic React Native components used to build and style the screen.
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

// Reusable components created for the fitness application.
// Using shared components keeps our forms visually consistent.
import PrimaryButton from "../components/buttons/PrimaryButton";
import FormInput from "../components/forms/FormInput";

// Shared design constants keep spacing and colors consistent
// throughout the application.
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

import { register } from "../api/auth";

export default function RegisterScreen() {
  // Store each field entered by the user.
  // These values are local only for now.
  // Later, this information will be sent to the Spring Boot backend.
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Temporary validation message displayed when something
  // prevents the user from continuing.
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // This function runs when the user presses the Sign Up button.
  // Validating the form locally.
  // Actual account creation will be added when the backend is implemented.
  const handleSignUp = async () => {
    if (isLoading) return; // Prevent multiple submissions while loading
    // Make sure the required fields contain something before continuing.
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !username.trim() ||
      !password ||
      !confirmPassword
    ) {
      setErrorMessage("Please complete all fields.");
      return;
    }

    // Make sure both password fields contain the same value.
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if(password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    // Clear any previous error message after validation succeeds.
    setErrorMessage("");
    setIsLoading(true); // Set loading state to true

    try{
      await register({
        firstName,
        lastName,
        email,
        username,
        password,
      });

      // Navigate to the login screen after successful registration.
      router.replace("/login")

    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to create account. Please try again.");
    } finally {
      setIsLoading(false); // Reset loading state
    }
  };

  // Allows the user to return to the login page.
  const handleBackToLogin = () => {
    router.back();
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
          {/* Application branding */}
          <Text style={styles.brand}>FitFitness</Text>

          {/* Registration heading */}
          <Text style={styles.welcomeText}>Welcome to FitFitness</Text>
          <Text style={styles.title}>Sign Up</Text>

          {/* First and last name fields */}
          <View style={styles.nameRow}>
            <View style={styles.nameField}>
              <FormInput
                label="First Name"
                placeholder="First name"
                value={firstName}
                onChangeText={setFirstName}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.nameSpacer} />

            <View style={styles.nameField}>
              <FormInput
                label="Last Name"
                placeholder="Last name"
                value={lastName}
                onChangeText={setLastName}
                autoCapitalize="words"
              />
            </View>
          </View>

          {/* Email address */}
          <FormInput
            label="Email"
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          {/* Username */}
          <FormInput
            label="Username"
            placeholder="Create a username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
          />

          {/* Password */}
          <FormInput
            label="Password"
            placeholder="Create a password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {/* Password confirmation */}
          <FormInput
            label="Confirm Password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          {/* Only display the error message when validation fails. */}
          {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : null}

          {/* Primary action */}
          <PrimaryButton
            title={isLoading ? "Creating Account..." : "Sign Up"}
            onPress={isLoading ? () => {} : handleSignUp}
            style={styles.signUpButton}
          />

          {/* Navigation back to the Login screen */}
          <View style={styles.loginRow}>
            <Text style={styles.loginPrompt}>
              Already have an account?{" "}
            </Text>

            <Text style={styles.loginLink} onPress={handleBackToLogin}>
              Log In
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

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

  // Main content container used throughout the form.
  content: {
    paddingHorizontal: Layout.screenPadding,
  },

  // Application name displayed above the form.
  brand: {
    textAlign: "center",
    color: Colors.primary,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: Layout.spacingLg,
  },

  // Smaller introductory text above the main heading.
  welcomeText: {
    textAlign: "center",
    color: Colors.textSecondary,
    fontSize: 14,
    marginBottom: Layout.spacingSm,
  },

  // Main registration heading.
  title: {
    textAlign: "center",
    color: Colors.textPrimary,
    fontSize: 30,
    fontWeight: "700",
    marginBottom: Layout.spacingXl,
  },

  // Places first name and last name next to each other.
  nameRow: {
    flexDirection: "row",
  },

  // Allows both name fields to share the available width equally.
  nameField: {
    flex: 1,
  },

  // Creates space between the two name fields.
  nameSpacer: {
    width: Layout.spacingMd,
  },

  // Validation message shown when the form cannot continue.
  errorText: {
    color: Colors.error,
    fontSize: 14,
    marginBottom: Layout.spacingMd,
  },

  // Adds some separation between the form and the main button.
  signUpButton: {
    marginTop: Layout.spacingSm,
  },

  // Aligns the login prompt and link on the same row.
  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: Layout.spacingLg,
  },

  // Standard text for the existing-account prompt.
  loginPrompt: {
    color: Colors.textSecondary,
  },

  // Clickable text that returns the user to Login.
  loginLink: {
    color: Colors.primary,
    fontWeight: "600",
  },
});