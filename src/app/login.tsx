import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import PrimaryButton from "../components/buttons/PrimaryButton";
import FormInput from "../components/forms/FormInput";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

export default function LoginScreen() {
  const handleLogin = () => {
    router.push("/home");
  };

  const handleSignUp = () => {
    router.push("/register");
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
        />

        <FormInput
          label="Password"
          placeholder="Enter your password"
          secureTextEntry
        />

        <Text
          style={styles.forgotPassword}
          onPress={() => router.push("/forgotPassword")}
        >
          Forgot username or password?
        </Text>

        <PrimaryButton
          title="Log In"
          onPress={handleLogin}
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