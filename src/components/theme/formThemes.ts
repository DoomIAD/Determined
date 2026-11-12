import { useTheme } from "@/components/theme/GetTheme";
import { ThemeColors } from "@/constants/Colors";
import { Layout } from "@/constants/Layout";
import { useMemo } from "react";
import { StyleSheet } from "react-native";

export const createFormThemes = (Colors: ThemeColors) =>
  StyleSheet.create({
    container: {
    width: "100%",
    marginBottom: Layout.spacingMd,
  },

  label: {
    fontSize: 14,
    color: Colors.primaryText,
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
    color: Colors.primaryText,
    backgroundColor: Colors.background,
  },
  })

// Use in any screen: const styles = useHistoryStyles();
export function useFormStyles() {
  const { colors } = useTheme();
  return useMemo(() => createFormThemes(colors), [colors]);
}