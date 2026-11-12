import { router } from "expo-router";
import { Text, View } from "react-native";


import { useTheme } from "@/components/theme/GetTheme";
import { useLoginStyles } from "@/components/theme/loginThemes";
import { useState } from "react";

import PrimaryButton from "../components/buttons/PrimaryButton";
import FormInput from "../components/forms/FormInput";

export default function forgotPasswordScreen() {
    const { colors: Colors } = useTheme();

    const styles = useLoginStyles(); // shared styles from GlobalStyles.ts
  
    const [email, setEmail] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const validEmail = /\S+@\S+\.\S+/.test(email);
    
    const handleReset = () => {
        // Make sure the required fields contain something before continuing.
        if (!email) {
            setErrorMessage("Please complete all fields.");
            return;
        }
        // Checks if email is formatted xxxx@xxxx.xxx
        if (!validEmail) {
            setErrorMessage("invalid email address");
            return;
        }
        // Clear any previous error message after validation succeeds.
        setErrorMessage("");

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
            value={email}
            onChangeText={setEmail}
        />
        <Text style={styles.welcome}>Please enter the email associated to the account to reset your password</Text>

        {/* Only display the error message when validation fails. */}
        {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
        ) : null}

        <PrimaryButton
          title="Send Code"
          onPress={handleReset}
          style={styles.loginButton}
        />
      </View>
    </View>
  );
}

