import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { login } from "@/api/auth";
import { useGlobalStyles } from "@/components/theme/GlobalStyles";
import PrimaryButton from "../components/buttons/PrimaryButton";
import FormInput from "../components/forms/FormInput";
import { useUser } from "../context/UserContext";

export default function LoginScreen() {
  const styles = useGlobalStyles(); // shared styles from GlobalStyles.ts

  // Store the values entered into the login form.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { setUser } = useUser();
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoginError(null);
    if (!email.trim() || !password) {
      setLoginError("Please enter your email and psetUserassword.");
      return;
    }

    setIsLoading(true);

    try {
      console.log("Attempting login for:", email);

      const user = await login(email, password);

      // Make the logged-in user available to other screens.
      setUser(user);

      console.log("Login successful for user ID:", user.userId);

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
    <View style={styles.loginContainer}>
      <View style={styles.content}>
        <Text style={styles.brand}>FitFitness</Text>

        <Text style={styles.welcome}>Welcome Back</Text>

        <Text style={styles.loginTitle}>Log In</Text>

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
