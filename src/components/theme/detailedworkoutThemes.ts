import { useTheme } from "@/components/theme/GetTheme";
import { ThemeColors } from "@/constants/Colors";
import { Layout } from "@/constants/Layout";
import { useMemo } from "react";
import { StyleSheet } from "react-native";
import {
    widthPercentageToDP as wp
} from "react-native-responsive-screen";

export const createDetailedWorkoutStyles = (Colors: ThemeColors) =>
  StyleSheet.create({

   container: {
    flex: 1,
    backgroundColor: "#FFF",
    // marginTop: 50,
  },

  scrollContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Layout.spacingXl,
    paddingBottom: 110,
  },

  backButtonContainer: {
    marginBottom: 20,
    marginTop: 10,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
  },

  backIcon: {
    color: Colors.primary,
    marginRight: 8,
  },

  backText: {
    fontSize: 16,
    color: Colors.primary,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Layout.spacingXl,
  },

  greeting: {
    color: Colors.textSecondary,
    fontSize: 14,
  },

  title: {
    color: Colors.textPrimary,
    fontSize: 32,
    fontWeight: "700",
  },

  exerciseList: {
    flexDirection: "column",
  },

  // Exercise card: laid out like the progression modal in history.tsx
  // (text on top, chart underneath, percentile badge in the top-right).
  exerciseContainer: {
    flexDirection: "column",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    marginBottom: 20,
    paddingBottom: 20,
  },

  exerciseTextContainer: {
    margin: 20,
    marginRight: 10,
    marginLeft: wp("12%"),
  },

  exerciseTitleText: {
    color: Colors.textPrimary,
    fontSize: wp("5%"),
    fontWeight: "700",
  },

  setRow: {
    marginBottom: 3,
  },

  exerciseText: {
    color: Colors.textPrimary,
    fontSize: wp("3%"),
  },

  exerciseGraph: {
    justifyContent: "center",
    alignItems: "center",
  },

  chartWrapper: {
    alignItems: "center",
    overflow: "visible",
  },

  emptyChartText: {
    color: Colors.textSecondary,
  },

  percentileWidget: {
    position: "absolute",
    top: -20,
    right: 18,
    zIndex: 10,
    backgroundColor: Colors.primaryLight,
    borderRadius: 12,
    paddingHorizontal: 5,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    marginTop: 5,
  },

  percentileWidgetValue: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.primary,
  },

  messageContainer: {
    paddingVertical: 30,
    alignItems: "center",
  },

  messageText: {
    color: Colors.textSecondary,
    fontSize: 16,
  },
  })

// Use in any screen: const styles = useDetailedWorkoutStyles();
export function useDetailedWorkoutStyles() {
  const { colors } = useTheme();
  return useMemo(() => createDetailedWorkoutStyles(colors), [colors]);
}