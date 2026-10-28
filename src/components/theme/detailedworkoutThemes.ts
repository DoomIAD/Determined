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
    backgroundColor: Colors.background,
    marginTop: 50,
  },

  scrollContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Layout.spacingXl,
    paddingBottom: 110,
  },

  backButtonContainer: {
    marginBottom: 20,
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
    color: Colors.secondaryText,
    fontSize: 14,
  },

  title: {
    color: Colors.primaryText,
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
    backgroundColor: Colors.background,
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
    color: Colors.primaryText,
    fontSize: wp("5%"),
    fontWeight: "700",
  },

  setRow: {
    marginBottom: 3,
  },

  exerciseText: {
    color: Colors.primaryText,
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
    color: Colors.secondaryText,
  },

  percentileWidget: {
    position: "absolute",
    top: -20,
    right: 18,
    zIndex: 10,
    backgroundColor: Colors.primary,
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
    color: Colors.primaryText,
  },

  messageContainer: {
    paddingVertical: 30,
    alignItems: "center",
  },

  messageText: {
    color: Colors.secondaryText,
    fontSize: 16,
  },


  screen: { 
    flex: 1, 
    padding: 16, 
    backgroundColor: Colors.background 
  },

  //
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  errorText: {
    fontSize: 16,
    color: Colors.secondaryText,
  },

  //   top container
  topComponent: {
    marginTop: 20,
  },


  moreButton: {
    position: "absolute",
    top: 12,
    right: 10,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },

//   widget for edit and delete
  menuBackdrop: {
    flex: 1,
  },

  menu: {
    position: "absolute",
    right: Layout.screenPadding + 10,
    minWidth: 150,
    backgroundColor: Colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,

    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },

  menuText: {
    color: Colors.primaryText,
    fontSize: 16,
    fontWeight: "500",
  },

  menuDivider: {
    height: 1,
    backgroundColor: Colors.background,
  },

  //   style for main container
  detailsContainer: {
    paddingVertical: 16,
    gap: 8,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 12,
  },
  workoutTitle: {
    flex: 1,
    fontSize: 28,
    fontWeight: "800",
    color: Colors.primaryText,
    letterSpacing: -0.5,
  },
  createdDateText: {
    fontSize: 13,
    color: Colors.secondaryText,
    fontWeight: "500",
  },
  workoutDescription: {
    fontSize: 16,
    color: Colors.secondaryText,
    lineHeight: 22,
  },

  //   exercise list

  exercisesSection: {
    marginTop: 24,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.primaryText,
    marginBottom: 16,
    letterSpacing: -0.4,
  },
  exerciseListContent: {
    gap: 12,
  },
  exerciseCard: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  orderBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  orderBadgeText: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.secondaryText,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.primaryText,
    marginBottom: 2,
  },
  targetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  targetDot: {
    fontSize: 12,
    color: Colors.secondaryText,
  },

  loggedRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  targetBadgeText: {
    fontSize: 13,
    color: Colors.secondaryText,
    fontWeight: "500",
  },
  loggedBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.success,
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: "hidden",
  },
  logButton: {
    backgroundColor: Colors.primary ?? "#007AFF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 8,
  },
  logButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  dropdownToggle: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.surface,
    alignItems: "center",
  },
  dropdownToggleText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.primary ?? "#007AFF",
  },
  instructionsBox: {
    marginTop: 8,
  },
  exerciseDetails: {
    fontSize: 13,
    color: Colors.secondaryText,
    marginTop: 4,
  },
  instructionsText: {
    fontSize: 13,
    color: Colors.secondaryText,
    lineHeight: 18,
  },

// for modal
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalView: {
    margin: 20,
    backgroundColor: Colors.background,
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    width: "90%",
  },
  modalButtonContainer: {
    width: "100%",
  },
  modalButton: {
    borderRadius: 20,
    padding: 10,
    backgroundColor: Colors.primary,
  },
  textStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  modalText: {
    marginBottom: 15,
    textAlign: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
    color: Colors.primaryText,
  },
  inputContainer: {
    width: "100%",
    marginBottom: 16,
  },

  })

// Use in any screen: const styles = useDetailedWorkoutStyles();
export function useDetailedWorkoutStyles() {
  const { colors } = useTheme();
  return useMemo(() => createDetailedWorkoutStyles(colors), [colors]);
}