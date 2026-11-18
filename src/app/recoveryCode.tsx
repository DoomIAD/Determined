import { router } from "expo-router";
import { Text, View } from "react-native";

import { useTheme } from "@/components/theme/GetTheme";
import { useLoginStyles } from "@/components/theme/loginThemes";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import PrimaryButton from "../components/buttons/PrimaryButton";
import FormInput from "../components/forms/FormInput";


export default function recoveryCodeScreen() {
  const styles = useLoginStyles(); // shared styles from GlobalStyles.ts
  const { colors: Colors } = useTheme();
  const { email } = useLocalSearchParams<{ email: string }>();

  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleEnter = () => {
    if (!code || code.length !== 6) {
      setErrorMessage("Please enter your 6-digit code.");
      return;
    }

    router.push({
      pathname: "/passwordReset",
      params: {
          email,
          code
      }
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.brand}>FitFitness</Text>
        <Text style={styles.title}>Forgot Password</Text>

        <Text style={styles.welcome}>Please enter your verification code</Text>
        <Text style={styles.welcome}>We've sent a code to your email. It should arrive in under 3 minutes</Text>

        <FormInput
          label="Code"
          placeholder="Enter your code"
          keyboardType="number-pad"
          autoCapitalize="none"
          value={code}
          onChangeText={setCode}
        />
        {errorMessage ? (
          <Text style={styles.errorText}>{errorMessage}</Text>
        ) : null}

        <PrimaryButton
          title="Confirm"
          onPress={handleEnter}
          style={styles.loginButton}
        />
      </View>
    </View>
  );
}
