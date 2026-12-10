import { useTheme } from "@/components/theme/GetTheme";
import { ThemeColors } from "@/constants/Colors";
import { Layout } from "@/constants/Layout";
import { useMemo } from "react";
import { StyleSheet } from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

const createPageTitleStyle = (Colors: ThemeColors) => ({
  color: Colors.primaryText,
  fontSize: 32,
  fontWeight: "700" as const,
});

const createPageSubtitleStyle = (Colors: ThemeColors) => ({
  color: Colors.secondaryText,
  fontSize: 19,
  fontWeight: "400" as const,
});

const pageHeaderTopPadding = Layout.spacingLg + Layout.spacingXl + 20;

const createDetailedWorkoutStyles = (Colors: ThemeColors) =>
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

  title: createPageTitleStyle(Colors),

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

const createFormThemes = (Colors: ThemeColors) =>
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

// Use in any screen: const styles = useFormStyles();
export function useFormStyles() {
  const { colors } = useTheme();
  return useMemo(() => createFormThemes(colors), [colors]);
}

const createHistoryStyles = (Colors: ThemeColors) =>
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
    paddingTop: pageHeaderTopPadding,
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
    ...createPageSubtitleStyle(Colors),
  },

  title: createPageTitleStyle(Colors),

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

const createHomeStyles = (Colors: ThemeColors) =>
  StyleSheet.create({
    // Main screen container.
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // Main scrolling content.
  // Bottom padding keeps the final section above the navigation bar.
  scrollContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: pageHeaderTopPadding,
    paddingBottom: 110,
  },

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

  title: createPageTitleStyle(Colors),

  subtitle: {
    ...createPageSubtitleStyle(Colors),
  },

  // Temporary circular profile button.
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

  // Standard spacing between Home screen sections.
  section: {
    marginBottom: Layout.spacingXl,
  },

  rowSection: {
    marginBottom: Layout.spacingSm,
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 12,
  },

  sectionTitle: {
    color: Colors.primaryText,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: Layout.spacingMd,
  },

  // Reusable information card style.
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusLg,
    padding: Layout.spacingMd,
    flex: 1,
  },

  workoutName: {
    color: Colors.primaryText,
    fontSize: 25,
    fontWeight: "700",
    marginBottom: Layout.spacingMd,
  },

  cardTitle: {
    color: Colors.primaryText,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: Layout.spacingMd,
  },
  cardMainText: {
    color: Colors.primaryText,
    fontSize: 35,
    fontWeight: "700",
    
  },
  cardSubtext: {
    color: Colors.secondaryText,
    fontSize: 15,
    marginBottom: Layout.spacingSm,
  },
  cardSubtext2: {
    color: Colors.primary,
    fontSize: 17,
    marginBottom: Layout.spacingSm,
  },

  exerciseText: {
    color: Colors.secondaryText,
    fontSize: 15,
    marginBottom: Layout.spacingSm,
  },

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

  // AI Coach feature card.
  coachCard: {
    flexDirection: "row",
    backgroundColor: Colors.primaryContainer,
    borderRadius: Layout.borderRadiusLg,
    padding: Layout.spacingLg,
  },

  coachIconContainer: {
    marginRight: Layout.spacingMd,
  },

  coachIcon: {
    fontSize: 28,
  },

  coachContent: {
    flex: 1,
  },

  coachTitle: {
    color: Colors.primaryText,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: Layout.spacingSm,
  },

  coachDescription: {
    color: Colors.secondaryText,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: Layout.spacingMd,
  },

  coachLink: {
    color: Colors.primary,
    fontWeight: "600",
  },

  // Holds the two quick-action cards.
  quickActionRow: {
    flexDirection: "row",
    gap: Layout.spacingMd,
  },

  quickActionCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusLg,
    paddingVertical: Layout.spacingLg,
    alignItems: "center",
  },

  quickActionIcon: {
    fontSize: 26,
    marginBottom: Layout.spacingSm,
  },

  quickActionText: {
    color: Colors.primaryText,
    fontWeight: "600",
  },

  // Header row for sections that include an action such as "See All".
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  seeAllText: {
    color: Colors.primary,
    fontWeight: "600",
    marginBottom: Layout.spacingMd,
  },

  cardText: {
    color: Colors.primaryText,
    fontSize: 14,
    marginBottom: Layout.spacingMd,
  },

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

  activityDate: {
    color: Colors.secondaryText,
    fontSize: 13,
    marginTop: Layout.spacingXs,
  },

  activityArrow: {
    color: Colors.secondaryText,
    fontSize: 28,
  },

  // Bottom navigation.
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
    width: 24,
    height: 24,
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

  })

// Use in any screen: const styles = useHomeStyles();
export function useHomeStyles() {
  const { colors } = useTheme();
  return useMemo(() => createHomeStyles(colors), [colors]);
}

const createLoginStyles = (Colors: ThemeColors) =>
  StyleSheet.create({

    errorText: {
    color: Colors.error,
    textAlign: "center",
    marginBottom: Layout.spacingSm,
  },

  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
  },

  content: {
    paddingHorizontal: Layout.screenPadding,
  },

  brand: {
    textAlign: "center",
    color: Colors.primary,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: Layout.spacingLg,
  },

  welcome: {
    textAlign: "center",
    color: Colors.secondaryText,
    marginBottom: Layout.spacingSm,
  },

  title: {
    textAlign: "center",
    fontSize: 30,
    fontWeight: "700",
    color: Colors.primaryText,
    marginBottom: Layout.spacingXl,
  },

  forgotPassword: {
    textAlign: "right",
    color: Colors.primary,
    marginBottom: Layout.spacingLg,
  },

  loginButton: {
    marginTop: Layout.spacingSm,
  },

  signUpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: Layout.spacingLg,
  },

  accountText: {
    color: Colors.secondaryText,
  },

  signUpText: {
    color: Colors.primary,
    fontWeight: "600",
  },
  // Fills the available device screen.
  keyboardView: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // Keeps content vertically centered when space allows,
  // while still allowing the screen to scroll when needed.
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: Layout.spacingXl,
  },

  // Smaller introductory text above the main heading.
  welcomeText: {
    textAlign: "center",
    color: Colors.secondaryText,
    fontSize: 14,
    marginBottom: Layout.spacingSm,
  },

  // Places first name and last name next to each other.
  nameRow: {
    flexDirection: "row",
  },

  // Allows both name fields to share the available width equally.
  nameField: {
    flex: 1,
  },

  // Creates space between the two name fields.
  nameSpacer: {
    width: Layout.spacingMd,
  },

  // Adds some separation between the form and the main button.
  signUpButton: {
    marginTop: Layout.spacingMd,
  },

  // Aligns the login prompt and link on the same row.
  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: Layout.spacingLg,
  },

  // Standard text for the existing-account prompt.
  loginPrompt: {
    color: Colors.secondaryText,
  },

  // Clickable text that returns the user to Login.
  loginLink: {
    color: Colors.primary,
    fontWeight: "600",
  },
    // Dropdown button.
    dropdownButton: {
        borderWidth: 1,
        borderColor: Colors.secondaryText,
        borderRadius: 8,
        padding: 15,
        marginBottom: 20,
    },

    // Text displayed inside the dropdown button.
    dropdownButtonText: {
        color: Colors.primaryText,
        fontSize: 16,
    },

    label: {
        color: Colors.primaryText,
        fontSize: 16,
        marginBottom: Layout.spacingSm,
    },

    primaryButton: {
        backgroundColor: Colors.primary,
    },

    secondaryButton: {
        backgroundColor: Colors.primaryContainer,
    },
  })

// Use in any screen: const styles = useLoginStyles();
export function useLoginStyles() {
  const { colors } = useTheme();
  return useMemo(() => createLoginStyles(colors), [colors]);
}

const createProfileStyles = (Colors: ThemeColors) =>
  StyleSheet.create({

    container: {
      flex: 1,
      backgroundColor: Colors.background,
    },
  settingsScrollView: {
    flex: 1,
  },
  settingsScrollContent: {
    padding: 20,
    paddingTop: Layout.spacingLg,
    paddingBottom: 110,
  },
  title: {
    ...createPageTitleStyle(Colors),
    marginLeft: 10,
    marginBottom: Layout.spacingXs,
  },
  subtitle: {
    ...createPageSubtitleStyle(Colors),
    marginLeft: 10,
  },
  description: {
    color: Colors.secondaryText,
    fontSize: 16,
    textAlign: "center",
    marginBottom: Layout.spacingLg,
  },
  backButton: {
    paddingTop: 12,
    left: 5,
  },
  backButtonText: {
    color: Colors.primary,
    fontSize: 30,
    fontWeight: "600",
  },
  category: {
    width: '100%',
    marginBottom: 24,
  },
  categoryTitle: {
    color: Colors.primaryText,
    marginBottom: 8,
    fontWeight: 'bold',
  },
  profileButton: {
    width: '100%',
    padding: 16,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    marginBottom: 4,
  },
  buttonText: {
    color: Colors.primaryText,
    fontSize: 16,
  },
  buttonSubtext: {
    color: Colors.tertiaryText,
    fontSize: 14,
  },
  buttonKey: {
    color: Colors.primaryText,
    fontSize: 14,
  },
  titleBar: {
    marginTop: Layout.spacingXl,
    marginBottom: Layout.spacingXl,
    width: '100%',
    paddingTop: 20,
    alignItems: 'flex-start',
  },

  // New Styles for the button styling
  buttonIconContainer: {
    color: Colors.primary,
    position: "absolute",
    left: 7,
  },
  buttonTitleStyle: {
    textAlign: "left",
    flex: 1,
    marginLeft: 35,
    color: Colors.primary,
  },
  buttonStyleTop: {
    backgroundColor: Colors.switchOn,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    height: 50,
  },
  buttonStyleMid: {
    backgroundColor: Colors.switchOn,
    height: 50,
  },
  buttonStyleBot: {
    backgroundColor: Colors.switchOn,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    height: 50,
  },
  buttonStyleStd: {
    backgroundColor: Colors.switchOn,
    borderRadius: 12,
    height: 50,
  },

  // Taken from showDetailedWorkout.tsx
  backIcon: {
    color: Colors.primary,
    marginRight: 8,
    alignSelf: "center",
  },

  // Bottom navigation.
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
  // Fills the available device screen.
    keyboardView: {
        flex: 1,
        backgroundColor: Colors.background,
    },

    // Keeps content vertically centered when space allows,
    // while still allowing the screen to scroll when needed.
    scrollContent: {
        flexGrow: 1,
        justifyContent: "flex-start",
        paddingVertical: Layout.spacingXl,
    },

    // Main content container.
    content: {
        paddingHorizontal: Layout.screenPadding,
    },

    // Dropdown button.
    dropdownButton: {
        borderWidth: 1,
        borderColor: Colors.secondaryText,
        borderRadius: 8,
        padding: 15,
        marginBottom: 20,
    },

    // Text displayed inside the dropdown button.
    dropdownButtonText: {
        color: Colors.primaryText,
        fontSize: 16,
    },
    // Space above the primary button.
    signUpButton: {
        paddingHorizontal: Layout.screenPadding,
        paddingBottom: Layout.spacingXl,
        paddingTop: Layout.spacingSm,
    },
    label: {
        color: Colors.primaryText,
        fontSize: 16,
        marginBottom: Layout.spacingSm,
    },
    // Makes the rows work and fill the space for weight/height
    nameRow: {
        flexDirection: "row",
        width: "100%",
        gap: 0,
    },
    nameField: {
        flex: 1,
        minWidth: 0,
    },
    primaryButton: {
        backgroundColor: Colors.primary,
    },

    secondaryButton: {
        backgroundColor: Colors.primary,
    },
    buttonContainer: {
        paddingHorizontal: Layout.screenPadding,
        paddingBottom: 50,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
    },
    categoryText: {
        color: Colors.primaryText,
        paddingTop: 10,
        justifyContent: 'space-between',
        width: '100%',
    },
  })

// Use in any screen: const styles = useProfileStyles();
export function useProfileStyles() {
  const { colors } = useTheme();
  return useMemo(() => createProfileStyles(colors), [colors]);
}

const createWorkoutStyles = (Colors: ThemeColors) =>
  StyleSheet.create({

   screen: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: Layout.spacingLg,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: Layout.screenPadding,
    marginTop: Layout.spacingXl,
    marginBottom: Layout.spacingXl,
    paddingTop: 20,
  },

  title: createPageTitleStyle(Colors),

  subtitle: {
    ...createPageSubtitleStyle(Colors),
  },

  section: {
    marginHorizontal: Layout.screenPadding,
    marginBottom: Layout.spacingMd,
  },

  sectionTitle: {
    color: Colors.secondaryText,
    fontSize: 20,
    fontWeight: "600",
    marginBottom: Layout.spacingSm,
  },

  scrollContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Layout.spacingSm,
    paddingBottom: 140,
  },

  workoutCard: {
    minHeight: 158,
    flexDirection: "row",
    alignItems: "center",

    backgroundColor: Colors.surface,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: Colors.border,

    paddingVertical: 22,
    paddingHorizontal: 17,
    marginBottom: 24,

    shadowColor: "#243B59",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.05,
    shadowRadius: 9,
    elevation: 2,
  },

  workoutSchedule: {
    width: 96,              
    alignSelf: "stretch",
    justifyContent: "center",
    paddingRight: 8,       
  },

  dayText: {
    color: Colors.secondaryText,
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 15,
  },

  startTimeText: {
    color: Colors.primaryText,
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: -0.5,
  },

  cardDivider: {
    width: 1,
    alignSelf: "stretch",
    backgroundColor: Colors.surface,
    marginRight: 16,
  },

  // Workout category icon.
  workoutIconCircle: {
    width: 63,
    height: 63,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 17,
    flexShrink: 0,
  },

  // Workout details container.
  workoutDetails: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
    paddingRight: 24,
  },

  // Workout name.
  workoutName: {
    color: Colors.primaryText,
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.4,
    lineHeight: 26,
  },

  // Workout duration row.
  durationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    gap: 9,
  },

  durationText: {
    color: Colors.secondaryText,
    fontSize: 17,
    fontWeight: "400",
  },

  // Three-dot action button.
  moreButton: {
    position: "absolute",
    top: 12,
    right: 10,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },

  // New Workout button.
  newWorkoutButton: {
    position: "absolute",
    right: Layout.screenPadding,
    bottom: 100,

    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    backgroundColor: Colors.primary,
    borderRadius: 28,

    paddingHorizontal: 18,

    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },

  newWorkoutText: {
    color: Colors.primaryContainer,
    fontSize: 17,
    fontWeight: "600",
    marginLeft: 13,
  },

  // Bottom navigation.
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

  // Ellipsis menu.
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

  // Form
  formContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Layout.spacingSm,
    paddingBottom: 140, // leaves room for the bottom navigation
  },

  fieldLabel: {
    color: Colors.secondaryText,
    fontSize: 15,
    fontWeight: "600",
    marginTop: Layout.spacingLg,
    marginBottom: 8,
  },

  fieldInput: {
    minHeight: 56,
    color: Colors.primaryText,
    fontSize: 17,
    fontWeight: "400",
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 17,
  },

  descriptionInput: {
    minHeight: 100,
    paddingTop: 16,
    textAlignVertical: "top",
  },

  fieldBox: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 17,
  },

  fieldText: {
    color: Colors.primaryText,
    fontSize: 17,
    fontWeight: "400",
  },

  fieldPlaceholder: {
    color: Colors.secondaryText,
    fontSize: 17,
    fontWeight: "400",
  },

  saveButton: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
    borderRadius: 28,
    marginTop: Layout.spacingXl,

    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },

  saveButtonText: {
    color: Colors.primaryText,
    fontSize: 17,
    fontWeight: "600",
  },

  // for exercise list
  exerciseListContainer: {
    paddingVertical: 8,
    gap: 5,
  },

  exerciseCountText: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.secondaryText || "#16d426",
  },

  exerciseCountContainer: {
    alignItems: "flex-end",
  },
  exerciseItem: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,

    // shadow
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,

    elevation: 2,
  },

  exerciseHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.primaryText,
  },
  deleteButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: Colors.surface,
  },
  deleteButtonPressed: {
    opacity: 0.6,
  },
  exerciseDetails: {
    fontSize: 13,
    color: Colors.secondaryText,
  },

  // Back Button Styles

  backIcon: {
    color: Colors.primary,
    marginRight: 8,
    alignSelf: "center",
  },

  backButton: {
    left: 5,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.surface, // tinted with your shadow color
    justifyContent: "center",
    paddingHorizontal: Layout.screenPadding,
  },

  modalTitle: {
    color: Colors.primaryText,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.8,
    marginBottom: Layout.spacingLg,
  },

  modalButton: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
    paddingHorizontal: 22,
  },

  //   back button styles
  backButtonContainer: {
    marginBottom: 20,
    marginTop: 25,
  },

  backText: {
    fontSize: 16,
    color: Colors.primary,
  },

  // search bar styles
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 16,
    marginTop: 16,
  },

  searchInput: { flex: 1, height: 44, marginLeft: 8, fontSize: 16 },

  emptyContainer: {
    padding: 20,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: Colors.secondaryText,
  },

  list: {
    flex: 1,
    marginBottom: 80,
  },

  //   page control

  pageControlContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  pageControlButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: Colors.primary,
  },
  pageControlButtonDisabled: {
    backgroundColor: Colors.border,
  },
  pageControlButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.primaryContainer,
    marginHorizontal: 4,
  },
  pageControlButtonTextDisabled: {
    color: Colors.secondaryText,
  },
  pageText: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.secondaryText,
  },

  cardHeader: {
    color: Colors.primaryText,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectArea: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  checkboxIcon: {
    marginRight: 12,
  },
  expandButton: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: Colors.surface,
  },

  //   muscle badge styles
  muscleContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 6,
  },
  muscleBadge: {
    backgroundColor: Colors.primaryContainer,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  muscleText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: "500",
  },
  //   add exercuse button styles
  confirmButton: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
  },
  confirmButtonText: {
    color: Colors.primaryText,
    fontSize: 16,
    fontWeight: "bold",
  },




  //back button styles for selectExercises.tsx
  exercisesBackButtonContainer: {
    marginBottom: 20,
    marginTop: 25,
  },

  exercisesBackButton: {
    flexDirection: "row",
    alignItems: "center",
  },

  exercisesBackIcon: {
    color: Colors.primary,
    marginRight: 8,
  },

  exercisesBackText: {
    fontSize: 16,
    color: Colors.primary,
  },

  headerText: {
    fontSize: 22,
    fontWeight: "black",
    color: Colors.primaryText,
  },

  // style for modal

  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: wp("2%"),
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: wp("3%"),
    paddingTop: hp("2%"),
    paddingBottom: wp("5%"),

    shadowColor: "#000000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
    resetBtnContainer: {
    alignSelf: "flex-end", 
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.error,
  },
  modalButtonContainer: {
    width: "100%",
    marginTop: hp("3%"),
  },
  modalText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },

  // filter input box
  filterBox: {
    minHeight: 35,
    height: hp("4%"),
    width: wp("23%"),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 17,
  },
  filterText: {
    fontSize: 14,
    color: Colors.secondaryText,
  },

  dragHandleContainer: {
    alignItems: "center",
    paddingVertical: hp("1%"),
  },
  dragHandle: {
    width: wp("10%"),
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.background,
  },

  sectionLabel: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.primaryText,
    marginTop: hp("3%"),
    marginBottom: hp("1%"),
  },
  itemSelectRow: {
    flexDirection: "row",
    gap: 20,
    flexWrap: "wrap",
  },
  itemSelectButton: {
    height: 36,
    // width: 90,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    alignSelf: "flex-start",
    justifyContent: "center",
  },
  itemSelectButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  itemSelectButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.primaryText,
    textTransform: "capitalize",
  },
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
  
  exerciseListContent: {
    gap: 12,
  },
  exerciseCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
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
    backgroundColor: Colors.primary ?? "#2bff00",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 8,
  },
  logButtonText: {
    color: Colors.primaryText,
    fontSize: 13,
    fontWeight: "700",
  },
  dropdownToggle: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    alignItems: "center",
  },
  dropdownToggleText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.primary ?? "#00ff00",
  },
  instructionsBox: {
    marginTop: 8,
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
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    width: "90%",
  },
  
  textStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  
  inputContainer: {
    width: "100%",
    marginBottom: 16,
  },

  dropdownList: {
    marginTop: 8,
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",

    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.05,
    shadowRadius: 9,
    elevation: 2,
  },

  dropdownItem: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 17,
    gap: 12,
  },

  dropdownItemSelected: {
    backgroundColor: Colors.primaryText,
  },

  optionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  })

// Use in any screen: const styles = useWorkoutStyles();
export function useWorkoutStyles() {
  const { colors } = useTheme();
  return useMemo(() => createWorkoutStyles(colors), [colors]);
}
