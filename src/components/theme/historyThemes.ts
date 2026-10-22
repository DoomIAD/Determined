import { useTheme } from "@/components/theme/GetTheme";
import { ThemeColors } from "@/constants/Colors";
import { useMemo } from "react";
import { StyleSheet } from "react-native";

export const createHistoryStyles = (Colors: ThemeColors) =>
  StyleSheet.create({

   
  })

// Use in any screen: const styles = useHistoryStyles();
export function useHistoryStyles() {
  const { colors } = useTheme();
  return useMemo(() => createHistoryStyles(colors), [colors]);
}