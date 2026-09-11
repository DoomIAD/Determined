import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import PrimaryButton from "../components/buttons/PrimaryButton";
import FormInput from "../components/forms/FormInput";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

export default function forgotPasswordScreen() {
  const handleReset = () => {
    router.push("/recoveryCode");
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.brand}>FitFitness</Text>
        <Text style={styles.title}>Forgot Password</Text>

        <FormInput
          label="Email"
          placeholder="Enter your email"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Text style={styles.welcome}>Please enter the email associated to the account to reset your password</Text>

        <PrimaryButton
          title="Send Code"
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
});