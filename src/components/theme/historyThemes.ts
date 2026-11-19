import { useTheme } from "@/components/theme/GetTheme";
import { ThemeColors } from "@/constants/Colors";
import { Layout } from "@/constants/Layout";
import { useMemo } from "react";
import { StyleSheet } from "react-native";
import {
    widthPercentageToDP as wp
} from "react-native-responsive-screen";

export const createHistoryStyles = (Colors: ThemeColors) =>
  StyleSheet.create({

  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
    paddingHorizontal: Layout.screenPadding,
  },
  description: {
    color: Colors.secondaryText,
    fontSize: 16,
    textAlign: "center",
    marginBottom: Layout.spacingLg,
  },

  backButton: {
    backgroundColor: Colors.primary,
    borderRadius: Layout.borderRadiusMd,
    paddingHorizontal: Layout.spacingLg,
    paddingVertical: Layout.spacingMd,
  },

// Root screen fills the viewport and uses the app background color.
  // Main screen container.
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },

// Scroll content provides page padding and bottom space for the fixed navigation bar.
  // Main scrolling content.
  // Bottom padding keeps the final section above the navigation bar.
  scrollContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Layout.spacingXl,
    paddingBottom: 110,
  },

// Header keeps the title/greeting on the left and profile shortcut on the right.
  // Header places the page title and profile button side by side.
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

  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  profileButtonText: {
    fontSize: 20,
  },

// Generic section spacing retained for reusable screen sections.
  // Standard spacing between Home screen sections.
  section: {
    marginBottom: Layout.spacingXl,
  },

  sectionTitle: {
    color: Colors.primaryText,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: Layout.spacingMd,
  },

// Shared surface styling for information cards.
  // Reusable information card style.
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusLg,
    padding: Layout.spacingLg,
  },

  workoutName: {
    color: Colors.primaryText,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: Layout.spacingMd,
  },

  exerciseText: {
    color: Colors.secondaryText,
    fontSize: 15,
    marginBottom: Layout.spacingSm,
  },

// Shared primary action-button styling.
  // Main workout action button.
  primaryAction: {
    backgroundColor: Colors.switchOn,
    borderRadius: Layout.borderRadiusMd,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: Layout.spacingMd,
  },

  primaryActionText: {
    color: Colors.primaryText,
    fontSize: 16,
    fontWeight: "600",
  },

// Layout for one row in the recent-workout or past-exercise lists.
  // Individual recent activity entry.
  activityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Layout.spacingMd,
  },

  activityDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },

  activityWorkout: {
    color: Colors.primaryText,
    fontSize: 16,
    fontWeight: "600",
  },

  exerciseCount: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  activityDate: {
    color: Colors.secondaryText,
    fontSize: 13,
    marginTop: Layout.spacingXs,
  },

  activityArrow: {
    color: Colors.secondaryText,
    fontSize: 28,
  },

/// Bottom navigation.
  bottomNavigation: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,

    flexDirection: "row",
    justifyContent: "space-around",

    backgroundColor: Colors.background,

    borderTopWidth: 1,
    borderTopColor: Colors.border,

    paddingTop: 10,
    paddingBottom: 18,
  },

  navItem: {
    alignItems: "center",
    minWidth: 55,
  },

  navIcon: {
    fontSize: 20,
    marginBottom: 4,
    tintColor: Colors.primaryText,
  },

  navText: {
    color: Colors.secondaryText,
    fontSize: 11,
  },

  activeNavIcon: {
    tintColor: Colors.primary,
    fontSize: 24,
    marginBottom: 2,
  },

  activeNavText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "700",
  },
// Layout for the weight-progress section.
  firstContainer: {
    width: "100%",
    marginBottom: 20,
  },
// Layout for the chart heading and current value.
  headerContainer: {
    marginBottom: 12,
    width: "100%",
    alignItems: "flex-start",
  },
  graphTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.primary,
  },
  graphSubtitle: {
    fontSize: 14,
    color: Colors.secondaryText,
    marginTop: 2,
  },
// Wrapper used to position chart overlays and measure available width.
  chartWrapper: {
    position: "relative",
    width: "100%",
    alignSelf: "stretch",
    overflow: "visible",
  },
// Small target-weight overlay positioned above the weight chart.
  goalWidget: {
    position: "absolute",
    top: 10,
    right: 15,
    zIndex: 10,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
  },
  goalWidgetLabel: {
    fontSize: 10,
    fontWeight: "500",
    color: Colors.secondaryText,
    textTransform: "uppercase",
  },
  goalWidgetValue: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.primary,
  },
// Styling for the interactive value label displayed by the chart pointer.
  chartPointerContainer: {
    height: 35,
    width: 80,
    backgroundColor: Colors.surface,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  chartPointerText: {
    color: Colors.primary,
  },

  //
// Horizontal container for the workout and active-day summary cards.
  cardContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: Layout.spacingLg,
  },
// Individual summary-card styling.
  dataCard: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 5,
    paddingTop: 10,
    paddingBottom: 10,
    marginHorizontal: 5,
    flex: 1,
  },
  dataCardTitle: {
    fontSize: 14,
    color: Colors.secondaryText,
    marginTop: 2,
  },
  dataCardSubtitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.primary,
  },
// Container spacing for history/activity lists.
  listContainer: {
    marginTop: Layout.spacingLg,
  },
// Shared heading style for history/activity lists.
  listTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.primaryText,
  },

  // list show more btn

  toggleButton: {
    paddingVertical: Layout.spacingMd,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Layout.spacingSm,
  },
  toggleButtonText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  // modal
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalView: {
    margin: 20,
    backgroundColor: Colors.surface,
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
  // log weight modal
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
    color: Colors.primaryText,
  },
  inputContainer: {
    color: Colors.surface,
    width: "100%",
    marginBottom: 16,
  },
  errorText: {
    color: Colors.warning,
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },

// Layout for the exercise-history modal's text and chart areas.
  // exercise container within modal
  modalExerciseContainer: {
    marginBottom: 10,
  },
  modalTitleText: {
    color: Colors.primaryText,
    fontSize: wp("5%"),
    fontWeight: "700",
    marginBottom: 10,
  },
  modalExerciseText: {
    color: Colors.primaryText,
    fontSize: wp("3%"),
    marginBottom: 5,
  },
// Centers the exercise progression chart inside the modal.
  exerciseGraph: {
    // flex: 8,
    justifyContent: "center",
    alignItems: "center",
    // width:"50%",
  },

// Percentile badge displayed above the exercise chart.
  percentileWidget: {
    position: "absolute",
    top: -20,
    right: 0,
    zIndex: 10,
    backgroundColor: Colors.primaryContainer,
    borderRadius: 12,
    paddingHorizontal: 5,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    marginTop: 5,
  },
  modalExerciseDescription: {
    color: Colors.primaryText,
    fontSize: wp("3%"),
    marginBottom: 15,
  },
  boldText: {
    fontWeight: "700",
    color: Colors.primaryText,
  },
  exerciseImg: {
    width: 300,
    height: 300,
  },
  emptyActivityContainer: {
  alignItems: "center",
  justifyContent: "center",
  paddingVertical: 20,
  paddingHorizontal: 16,
},
emptyActivityText: {
  color: Colors.secondaryText,
  fontSize: 14,
  textAlign: "center",
  marginBottom: 12,
},
emptyActivityButton: {
  backgroundColor: Colors.primary,
  paddingVertical: 10,
  paddingHorizontal: 18,
  borderRadius: 10,
},
emptyActivityButtonText: {
  color: Colors.primaryContainer,
  fontSize: 14,
  fontWeight: "600",
},
  })

// Use in any screen: const styles = useHistoryStyles();
export function useHistoryStyles() {
  const { colors } = useTheme();
  return useMemo(() => createHistoryStyles(colors), [colors]);
}