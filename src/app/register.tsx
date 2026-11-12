import { router } from "expo-router";
import { useState } from "react";

// Basic React Native components used to build and style the screen.
import { useTheme } from "@/components/theme/GetTheme";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    View
} from "react-native";

// Reusable components created for the fitness application.
// Using shared components keeps our forms visually consistent.
import PrimaryButton from "../components/buttons/PrimaryButton";
import FormInput from "../components/forms/FormInput";

// Shared design constants keep spacing and colors consistent
// throughout the application.
import { useLoginStyles } from "@/components/theme/loginThemes";

import { register } from "../api/auth";

import * as SecureStore from "expo-secure-store";
import { useUser } from "../context/UserContext";

export default function RegisterScreen() {
  const styles = useLoginStyles(); // shared styles from GlobalStyles.ts
  const { colors: Colors } = useTheme();

  const { setUser } = useUser();

  // Store each field entered by the user.
  // These values are local only for now.
  // Later, this information will be sent to the Spring Boot backend.
  const [firstName, setFirstName] = useState("john");
  const [lastName, setLastName] = useState("doe");
  const [email, setEmail] = useState("john.doe@example.com");
  const [username, setUsername] = useState("johndoe");
  const [password, setPassword] = useState("password123");
  const [confirmPassword, setConfirmPassword] = useState("password123");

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
      const result = await register({
        firstName,
        lastName,
        email,
        username,
        password,
      });

      // Store the session token securely on the device.
      await SecureStore.setItemAsync("fitness_session_token", result.token);

      // Store the user's profile in application state.
      setUser(result.user);

      // Navigate to the assessment screen after successful registration.
      router.replace("/assessment")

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
