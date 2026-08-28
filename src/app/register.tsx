// Import the basic React Native components needed for this temporary screen.
import { StyleSheet, Text, View } from "react-native";

// Temporary registration screen.
export default function RegisterScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>
    </View>
  );
}

// Styles for the temporary registration screen.
// We will replace this with the full Figma design once routing is verified.
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
  },
});