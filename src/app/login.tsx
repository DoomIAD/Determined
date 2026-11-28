import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

import { login } from "@/api/auth";
import { useTheme } from "@/components/theme/GetTheme";
import { useLoginStyles } from "@/components/theme/loginThemes";
import * as SecureStore from "expo-secure-store";
import PrimaryButton from "../components/buttons/PrimaryButton";
import FormInput from "../components/forms/FormInput";
import { useUser } from "../context/UserContext";

import { downloadUserDataToLocalDb } from "../api/syncBackend";
export default function LoginScreen() {
  const { colors: Colors } = useTheme();
  const styles = useLoginStyles(); // shared styles from GlobalStyles.ts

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
      const result = await login(email, password);

      // Store the session token securely on the device.
      await SecureStore.setItemAsync("fitness_session_token", result.token);
      await SecureStore.setItemAsync("fitness_user", JSON.stringify(result.user)); // add this

      // Store the user's profile in application state.
      setUser(result.user);



      // download user data to local db
      await downloadUserDataToLocalDb(result.user.userId);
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
  };

  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
      (async () => {
        try {
          const token = await SecureStore.getItemAsync("fitness_session_token");
          const savedUser = await SecureStore.getItemAsync("fitness_user");

          if (token && savedUser) {
            setUser(JSON.parse(savedUser));
            router.replace("/home");
            return;
          }
        } catch (error) {
          console.error("Session restore error:", error);
        }
        setIsRestoring(false);
      })();
  }, []);

  if (isRestoring) return <View style={styles.container} />;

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
