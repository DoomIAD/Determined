import { router } from "expo-router";
import { Text, View } from "react-native";


import { useTheme } from "@/components/theme/GetTheme";
import { useLoginStyles } from "@/components/theme/loginThemes";
import { useState } from "react";

import { forgotPassword } from "@/api/auth";
import PrimaryButton from "../components/buttons/PrimaryButton";
import FormInput from "../components/forms/FormInput";

export default function forgotPasswordScreen() {
    const { colors: Colors } = useTheme();

    const styles = useLoginStyles(); // shared styles from GlobalStyles.ts
  
    const [email, setEmail] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const validEmail = /\S+@\S+\.\S+/.test(email);
    const [loading, setLoading] = useState(false);
    
    const handleReset = async () => {
      if (!email) {
        setErrorMessage("Please complete all fields.");
        return;
      }

      if (!validEmail) {
        setErrorMessage("Invalid email address.");
        return;
      }

      try {
        setLoading(true);
        setErrorMessage("");

        await forgotPassword(email.trim());

        router.push({
          pathname: "/recoveryCode",
          params: { email: email.trim() }
        });

      } catch (error) {
        setErrorMessage("Unable to send reset code. Please try again.");
      } finally {
        setLoading(false);
      }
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
            value={email}
            onChangeText={setEmail}
        />
        <Text style={styles.welcome}>Please enter the email associated to the account to reset your password</Text>

        {/* Only display the error message when validation fails. */}
        {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
        ) : null}

        <PrimaryButton
          title={loading ? "Sending..." : "Send Code"}
          onPress={handleReset}
          style={styles.loginButton}
          disabled={loading}
        />
      </View>
    </View>
  );
}

