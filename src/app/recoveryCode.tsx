import { router } from "expo-router";
import { Text, View } from "react-native";

import { useGlobalStyles } from "@/components/theme/GlobalStyles";
import PrimaryButton from "../components/buttons/PrimaryButton";
import FormInput from "../components/forms/FormInput";


export default function recoveryCodeScreen() {
  const styles = useGlobalStyles(); // shared styles from GlobalStyles.ts

  const handleEnter = () => {
    router.push("/passwordReset");
  };

  return (
    <View style={styles.loginContainer}>
      <View style={styles.content}>
        <Text style={styles.brand}>FitFitness</Text>
        <Text style={styles.loginTitle}>Forgot Password</Text>

        <Text style={styles.welcome}>Please enter your verification code</Text>
        <Text style={styles.welcome}>We've sent a code to your email. It should arrive in under 3 minutes</Text>

        <FormInput
          label="Code"
          placeholder="Enter your code"
          keyboardType="number-pad"
          autoCapitalize="none"
        />

        <PrimaryButton
          title="Confirm"
          onPress={handleEnter}
          style={styles.loginButton}
        />
      </View>
    </View>
  );
}
