import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { login } from "@/api/auth";
import PrimaryButton from "../components/buttons/PrimaryButton";
import FormInput from "../components/forms/FormInput";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";
import { useUser } from "../context/UserContext";
import * as SecureStore from "expo-secure-store";

export default function LoginScreen() {

  // Store the values entered into the login form.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { setUser } = useUser();
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoginError(null);
    if (!email.trim() || !password) {
      setLoginError("Please enter your email and password.");
      return;
    }

    setIsLoading(true);

    try {
      console.log("Attempting login for:", email);

      
      const result = await login(email, password);

      // Store the session token securely on the device.
      await SecureStore.setItemAsync("fitness_session_token", result.token);

      // Store the user's profile in application state.
      setUser(result.user);

      console.log("Login successful for user ID:", result.user.userId);

      router.replace("/home");

    } catch (error) {
      console.error("Login error:", error);

      setLoginError(
        error instanceof Error
          ? error.message
          : "Unable to log in. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = () => {
    router.push("/register");
    //router.push("/home");
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.brand}>FitFitness</Text>

        <Text style={styles.welcome}>Welcome Back</Text>

        <Text style={styles.title}>Log In</Text>

        <FormInput
          label="Email"
          placeholder="Enter your email"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <FormInput
          label="Password"
          placeholder="Enter your password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Text
          style={styles.forgotPassword}
          onPress={() => router.push("./forgotPassword")}
        >
          Forgot username or password?
        </Text>

        {loginError && (
          <Text style={styles.errorText}>
            {loginError}
          </Text>
        )}
        <PrimaryButton
          title={isLoading ? "Logging In..." : "Log In"}
          onPress={isLoading ? () => {} : handleLogin}
          style={styles.loginButton}
        />

        <View style={styles.signUpContainer}>
          <Text style={styles.accountText}>
            Don't have an account?{" "}
          </Text>

          <Text
            style={styles.signUpText}
            onPress={handleSignUp}
          >
            Sign Up
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
    errorText: {
    color: "#D32F2F",
    textAlign: "center",
    marginBottom: Layout.spacingSm,
  },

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
});