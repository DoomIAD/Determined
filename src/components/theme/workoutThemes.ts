import { useTheme } from "@/components/theme/GetTheme";
import { ThemeColors } from "@/constants/Colors";
import { useMemo } from "react";
import { StyleSheet } from "react-native";

export const createWorkoutStyles = (Colors: ThemeColors) =>
  StyleSheet.create({

   
  })

// Use in any screen: const styles = useWorkoutStyles();
export function useWorkoutStyles() {
  const { colors } = useTheme();
  return useMemo(() => createWorkoutStyles(colors), [colors]);
}