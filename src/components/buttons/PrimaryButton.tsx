import { useTheme } from "@/components/theme/GetTheme";
import { useMemo } from "react";
import {
    Pressable,
    StyleSheet,
    Text,
    ViewStyle,
} from "react-native";
import { Layout } from "../../constants/Layout";


interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
  disabled?: boolean;
}

export default function PrimaryButton({
  title,
  onPress,
  style,
  disabled = false,
}: PrimaryButtonProps) {
  const { colors: Colors } = useTheme();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        pressed && !disabled && styles.buttonPressed,
        disabled && styles.buttonDisabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
    >
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const createStyles = (Colors: any) =>
  StyleSheet.create({
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: Layout.borderRadiusMd,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonPressed: {
    opacity: 0.8,
  },

  buttonDisabled: {
    opacity: 0.5,
  },

  text: {
    color: Colors.primaryText,
    fontSize: 16,
    fontWeight: "600",
  },
});