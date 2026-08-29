import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";

import { Colors } from "../../constants/Colors";
import { Layout } from "../../constants/Layout";

interface FormInputProps extends TextInputProps {
  label: string;
}

export default function FormInput({
  label,
  ...textInputProps
}: FormInputProps) {
  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <TextInput
        style={styles.input}
        placeholderTextColor={Colors.textSecondary}
        {...textInputProps}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: Layout.spacingMd,
  },

  label: {
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: Layout.spacingSm,
  },

  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Layout.borderRadiusMd,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.textPrimary,
    backgroundColor: Colors.background,
  },
});