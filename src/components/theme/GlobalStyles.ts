import { useTheme } from "@/components/theme/GetTheme";
import { ThemeColors } from "@/constants/Colors";
import { Layout } from "@/constants/Layout";
import { useMemo } from "react";
import { StyleSheet } from "react-native";
import {
    widthPercentageToDP as wp
} from "react-native-responsive-screen";

export const createGlobalStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    // Global & Screen Container Styles
    screen: {
      flex: 1,
      backgroundColor: colors.background,
      paddingTop: Layout.spacingLg,
    },
    loginContainer: {
      flex: 1,
      backgroundColor: colors.background,
      justifyContent: "center",
    },
    container: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.surface,
      paddingHorizontal: Layout.screenPadding,
      marginTop: 50,
    },
    pagesContainer: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 20,
    },
    scrollContentLogin: {
      flexGrow: 1,
      justifyContent: "center",
      paddingVertical: Layout.spacingXl,
    },
    scrollContentWorkout: {
      paddingHorizontal: Layout.screenPadding,
      paddingTop: 0,
      paddingBottom: 140,
    },
    primaryAction2: {
      backgroundColor: colors.primary,
      borderRadius: Layout.borderRadiusMd,
      paddingVertical: 14,
      alignItems: "center",
      marginTop: Layout.spacingMd,
    },

    primaryActionText2: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "600",
    },
    scrollContent: {
      paddingHorizontal: Layout.screenPadding,
      paddingTop: Layout.spacingXl,
      paddingBottom: 110,
      flexGrow: 1,
      justifyContent: "center",
      paddingVertical: Layout.spacingXl,
    },
    content: {
      paddingHorizontal: Layout.screenPadding,
    },
    keyboardView: {
      flex: 1,
      backgroundColor: colors.background,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      width: "100%",
    },

    // Header & Titles
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: Layout.spacingXl,
      marginHorizontal: Layout.screenPadding,
      marginTop: Layout.spacingXl,
      paddingTop: 20,
    },

    header2: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: Layout.spacingXl,
    },
    titleBar: {
      marginTop: 5,
      width: "100%",
      height: 100,
      flexDirection: "row",
      alignItems: "center",
    },
    headerContainer: {
      marginBottom: 12,
      width: "100%",
      alignItems: "flex-start",
    },
    sectionHeaderRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    greeting: {
      color: colors.textSecondary,
      fontSize: 14,
    },
    workoutTitle: {
      color: colors.textPrimary,
      fontSize: 38,
      fontWeight: "800",
      letterSpacing: -1.2,
      marginBottom: Layout.spacingSm,
    },
    loginTitle: {
      color: colors.textPrimary,
      textAlign: "center",
      fontSize: 30,
      fontWeight: "700",
      marginBottom: Layout.spacingXl,
    },
    title: {
      textAlign: "center",
      fontSize: 30,
      fontWeight: "700",
      color: colors.textPrimary,
      marginBottom: Layout.spacingXl,
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 19,
      fontWeight: "400",
    },
    brand: {
      textAlign: "center",
      color: colors.primary,
      fontSize: 18,
      fontWeight: "700",
      marginBottom: Layout.spacingLg,
    },
    welcome: {
      textAlign: "center",
      color: colors.textSecondary,
      marginBottom: Layout.spacingSm,
    },
    welcomeText: {
      textAlign: "center",
      color: colors.textSecondary,
      fontSize: 14,
      marginBottom: Layout.spacingSm,
    },
    description: {
      color: colors.textSecondary,
      fontSize: 16,
      textAlign: "center",
      marginBottom: Layout.spacingLg,
    },

    // Sectioning & Cards
    section: {
      marginBottom: Layout.spacingXl,
      marginHorizontal: Layout.screenPadding,
    },
    sectionTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: "700",
      marginBottom: Layout.spacingMd,
    },
    seeAllText: {
      color: colors.primary,
      fontWeight: "600",
      marginBottom: Layout.spacingMd,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: Layout.borderRadiusLg,
      padding: Layout.spacingLg,
    },
    firstContainer: {
      width: "100%",
      marginBottom: 20,
    },

    // Profile & Back Buttons
    profileButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.primaryLight,
      alignItems: "center",
      justifyContent: "center",
    },
    profileButtonText: {
      fontSize: 20,
    },
    backButtonContainer: {
      flexDirection: "row",
      marginTop: 25,
      marginBottom: 20,
    },
    pagesBackButton: {
      paddingTop: 12,
      left: 5,
    },
    backButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.primary,
      borderRadius: Layout.borderRadiusMd,
      paddingHorizontal: Layout.spacingLg,
      paddingVertical: Layout.spacingMd,
      paddingTop: 12,
      left: 5,
    },
    backIcon: {
      color: colors.primary,
      marginRight: 8,
      alignSelf: "center",
    },
    backText: {
      fontSize: 16,
      color: colors.primary,
      alignSelf: "center",
    },

    // Action Cards & Quick Actions
    quickActionRow: {
      flexDirection: "row",
      gap: Layout.spacingMd,
    },
    quickActionCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: Layout.borderRadiusLg,
      paddingVertical: Layout.spacingLg,
      alignItems: "center",
    },
    quickActionIcon: {
      fontSize: 26,
      marginBottom: Layout.spacingSm,
    },
    quickActionText: {
      color: colors.textPrimary,
      fontWeight: "600",
    },

    // AI Coach
    coachCard: {
      flexDirection: "row",
      backgroundColor: colors.primaryLight,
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
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: "700",
      marginBottom: Layout.spacingSm,
    },
    coachDescription: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 20,
      marginBottom: Layout.spacingMd,
    },
    coachLink: {
      color: colors.primary,
      fontWeight: "600",
    },

    // Search Bar
    searchContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#f0f0f0",
      paddingHorizontal: 12,
      borderRadius: 8,
      marginBottom: 16,
      marginTop: 16,
    },
    searchInput: {
      flex: 1,
      height: 44,
      marginLeft: 8,
      fontSize: 16,
    },

    // Lists & Pagination
    list: {
      flex: 1,
      marginBottom: 80,
    },
    listContainer: {
      marginTop: Layout.spacingLg,
    },
    listTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.textPrimary,
    },
    emptyContainer: {
      padding: 20,
      alignItems: "center",
    },
    emptyText: {
      fontSize: 16,
      color: colors.textSecondary,
    },
    pageControlContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    pageControlButton: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 8,
      backgroundColor: colors.primaryLight,
    },
    pageControlButtonDisabled: {
      backgroundColor: colors.border,
    },
    pageControlButtonText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.primary,
      marginHorizontal: 4,
    },
    pageControlButtonTextDisabled: {
      color: colors.textSecondary,
    },
    pageText: {
      fontSize: 14,
      fontWeight: "500",
      color: colors.textSecondary,
    },

    // Exercises & Workouts
    exerciseList: {
      flexDirection: "column",
    },
    exerciseItem: {
      backgroundColor: "#fff",
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: "#e1e8ed",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    exerciseContainer: {
      flexDirection: "column",
      backgroundColor: "#FFFFFF",
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      marginBottom: 20,
      paddingBottom: 20,
    },
    exerciseTextContainer: {
      margin: 20,
      marginRight: 10,
      marginLeft: wp("12%"),
    },
    exerciseName: {
      fontSize: 16,
      fontWeight: "600",
      color: "#1a1a1a",
    },
    exerciseTitleText: {
      color: colors.textPrimary,
      fontSize: wp("5%"),
      fontWeight: "700",
    },
    exerciseDetails: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 4,
    },
    exerciseText: {
      color: colors.textPrimary,
      fontSize: wp("3%"),
      marginBottom: Layout.spacingSm,
    },
    exerciseInput: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: Layout.borderRadiusLg,
      padding: Layout.spacingMd,
      marginBottom: Layout.spacingMd,
      color: colors.textPrimary,
      fontSize: 16,
    },
    exerciseImg: {
      width: 300,
      height: 300,
    },
    exerciseGraph: {
      justifyContent: "center",
      alignItems: "center",
    },
    workoutName: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: "700",
      marginBottom: Layout.spacingMd,
      letterSpacing: -0.4,
      lineHeight: 26,
    },
    workoutCard: {
      minHeight: 158,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.background,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: "#EAF0F7",
      paddingVertical: 22,
      paddingHorizontal: 17,
      marginBottom: 24,
      shadowColor: "#243B59",
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.05,
      shadowRadius: 9,
      elevation: 2,
    },
    activeWorkoutCard: {
      minHeight: 100,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.primaryLight,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: "#EAF0F7",
      paddingVertical: 22,
      paddingHorizontal: 17,
      marginBottom: 50,
      shadowColor: "#243B59",
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.05,
      shadowRadius: 9,
      elevation: 2,
    },
    workoutDetails: {
      flex: 1,
      minWidth: 0,
      justifyContent: "center",
      paddingRight: 24,
    },
    workoutSchedule: {
      width: 96,
      alignSelf: "stretch",
      justifyContent: "center",
      paddingRight: 8,
    },
    workoutIconCircle: {
      width: 63,
      height: 63,
      borderRadius: 32,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 17,
      flexShrink: 0,
    },
    newWorkoutButton: {
      position: "absolute",
      right: Layout.screenPadding,
      bottom: 100,
      minHeight: 56,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.primary,
      borderRadius: 28,
      paddingHorizontal: 18,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.18,
      shadowRadius: 10,
      elevation: 5,
    },
    newWorkoutText: {
      color: "#FFFFFF",
      fontSize: 17,
      fontWeight: "600",
      marginLeft: 13,
    },
    exerciseCount: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: "600",
    },
    setRow: {
      marginBottom: 3,
    },

    // Muscles & Badges
    muscleContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
      marginTop: 6,
    },
    muscleBadge: {
      backgroundColor: colors.primaryLight,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 12,
      alignSelf: "flex-start",
    },
    muscleText: {
      fontSize: 12,
      color: colors.primary,
      fontWeight: "500",
    },

    // Analysis & Results
    analysisCard: {
      backgroundColor: colors.surface,
      borderRadius: Layout.borderRadiusLg,
      padding: Layout.spacingLg,
      marginBottom: Layout.spacingXl,
    },
    analysisText: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 22,
      marginBottom: Layout.spacingSm,
    },
    scoreText: {
      color: colors.primary,
      fontSize: 26,
      fontWeight: "700",
      marginBottom: Layout.spacingMd,
    },
    resultHeading: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "700",
      marginTop: Layout.spacingMd,
      marginBottom: Layout.spacingSm,
    },
    errorText: {
      color: colors.error,
      fontSize: 14,
      marginTop: 4,
      marginLeft: 4,
      marginBottom: Layout.spacingMd,
      textAlign: "center",
    },

    // Forms & Inputs
    formContent: {
      paddingHorizontal: Layout.screenPadding,
      paddingTop: Layout.spacingSm,
      paddingBottom: 140,
    },
    fieldLabel: {
      color: colors.textSecondary,
      fontSize: 15,
      fontWeight: "600",
      marginTop: Layout.spacingLg,
      marginBottom: 8,
    },
    fieldInput: {
      minHeight: 56,
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "400",
      backgroundColor: colors.background,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: "#EAF0F7",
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
      backgroundColor: colors.background,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: "#EAF0F7",
      paddingHorizontal: 17,
    },
    fieldText: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "400",
    },
    fieldPlaceholder: {
      color: colors.textSecondary,
      fontSize: 17,
      fontWeight: "400",
    },
    inputContainer: {
      width: "100%",
      marginBottom: 16,
    },
    label: {
      color: colors.textPrimary,
      fontSize: 16,
      marginBottom: Layout.spacingSm,
    },
    nameRow: {
      flexDirection: "row",
      width: "100%",
      gap: 0,
    },
    nameField: {
      flex: 1,
      minWidth: 0,
    },
    nameSpacer: {
      width: Layout.spacingMd,
    },
    dropdownButton: {
      borderWidth: 1,
      borderColor: colors.textSecondary,
      borderRadius: 8,
      padding: 15,
      marginBottom: 20,
    },
    dropdownButtonText: {
      color: colors.textPrimary,
      fontSize: 16,
    },

    // Buttons
    saveButton: {
      minHeight: 56,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.primary,
      borderRadius: 28,
      marginTop: Layout.spacingXl,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.18,
      shadowRadius: 10,
      elevation: 5,
    },
    saveButtonText: {
      color: "#FFFFFF",
      fontSize: 17,
      fontWeight: "600",
    },
    confirmButton: {
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 8,
      alignItems: "center",
      position: "absolute",
      bottom: 16,
      left: 16,
      right: 16,
    },
    confirmButtonText: {
      color: colors.primaryLight,
      fontSize: 16,
      fontWeight: "bold",
    },
    primaryAction: {
      backgroundColor: colors.primary,
      borderRadius: Layout.borderRadiusMd,
      paddingVertical: 14,
      alignItems: "center",
      marginTop: Layout.spacingMd,
    },
    primaryActionText: {
      color: "#FFFFFF",
      fontSize: 16,
      fontWeight: "600",
    },
    primaryButton: {
      backgroundColor: colors.primary,
    },
    secondaryButton: {
      backgroundColor: colors.secondary,
    },
    loginButton: {
      marginTop: Layout.spacingSm,
    },
    signUpButton2: {
      marginTop: Layout.spacingSm,
    },
    signUpButton: {
      marginTop: Layout.spacingSm,
      paddingHorizontal: Layout.screenPadding,
      paddingBottom: Layout.spacingXl,
      paddingTop: Layout.spacingSm,
    },
    buttonHovered: {
      backgroundColor: colors.primaryLight2,
    },
    buttonContainer: {
      paddingHorizontal: Layout.screenPadding,
      paddingBottom: 50,
    },
    toggleButton: {
      paddingVertical: Layout.spacingMd,
      alignItems: "center",
      justifyContent: "center",
      marginTop: Layout.spacingSm,
    },
    toggleButtonText: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "600",
    },
    calendarButton: {
      paddingTop: 0,
      width: 44,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
      transform: [{ translateY: -14 }],
    },
    workoutSection: {
      marginHorizontal: Layout.screenPadding,
      marginBottom: Layout.spacingMd,
    },
    sectionWorkoutTitle: {
      color: colors.textSecondary,
      fontSize: 25,
      fontWeight: "600",
      marginBottom: Layout.spacingSm,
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
    trashButton: {
      width: 32,
      height: 32,
      alignItems: "center",
      justifyContent: "center",
    },
    expandButton: {
      padding: 6,
      borderRadius: 20,
      backgroundColor: "#f5f5f5",
    },

    // Navigation Bar
    bottomNavigation: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      flexDirection: "row",
      justifyContent: "space-around",
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.border,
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
    },
    navText: {
      color: colors.textSecondary,
      fontSize: 11,
    },
    activeNavIcon: {
      color: colors.primary,
      fontSize: 24,
      marginBottom: 2,
    },
    activeNavText: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: "700",
    },

    // Activity & Rows
    activityRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: Layout.spacingMd,
    },
    activityDivider: {
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    activityWorkout: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "600",
    },
    activityDate: {
      color: colors.textSecondary,
      fontSize: 13,
      marginTop: Layout.spacingXs,
    },
    activityArrow: {
      color: colors.textSecondary,
      fontSize: 28,
    },
    cardHeader: {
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

    // Charts & Widgets
    graphTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.primary,
    },
    graphSubtitle: {
      fontSize: 14,
      color: colors.secondary,
      marginTop: 2,
    },
    chartWrapper: {
      position: "relative",
      width: "100%",
      alignSelf: "stretch",
      overflow: "visible",
      //alignItems: "center",
    },
    emptyChartText: {
      color: colors.textSecondary,
    },
    goalWidget: {
      position: "absolute",
      top: 10,
      right: 15,
      zIndex: 10,
      backgroundColor: colors.surface,
      borderRadius: 12,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
    },
    goalWidgetLabel: {
      fontSize: 10,
      fontWeight: "500",
      color: colors.secondary,
      textTransform: "uppercase",
    },
    goalWidgetValue: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.primary,
    },
    percentileWidget: {
      position: "absolute",
      top: -20,
      right: 18,
      zIndex: 10,
      backgroundColor: colors.primaryLight,
      borderRadius: 12,
      paddingHorizontal: 5,
      paddingVertical: 4,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      marginTop: 5,
    },
    percentileWidgetValue: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.primary,
    },
    chartPointerContainer: {
      height: 35,
      width: 80,
      backgroundColor: "#1F2937",
      borderRadius: 6,
      justifyContent: "center",
      alignItems: "center",
    },
    chartPointerText: {
      color: colors.primary,
    },
    cardContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: Layout.spacingLg,
    },
    dataCard: {
      borderWidth: 1,
      borderColor: "#e5e7eb",
      borderRadius: 10,
      padding: 5,
      paddingTop: 10,
      paddingBottom: 10,
      marginHorizontal: 5,
      flex: 1,
    },
    dataCardTitle: {
      fontSize: 14,
      color: colors.secondary,
      marginTop: 2,
    },
    dataCardSubtitle: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.primary,
    },

    // Modals
    centeredView: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(36, 59, 89, 0.45)",
      justifyContent: "center",
      paddingHorizontal: Layout.screenPadding,
    },
    modalView: {
      margin: 20,
      backgroundColor: "#FFFFFF",
      borderRadius: 16,
      padding: 18,
      alignItems: "center",
      width: "90%",
    },
    modalCard: {
      backgroundColor: colors.background,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: "#EAF0F7",
      padding: 22,
      shadowColor: "#243B59",
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.05,
      shadowRadius: 9,
      elevation: 2,
    },
    modalButtonContainer: {
      width: "100%",
    },
    modalButton: {
      borderRadius: 28,
      padding: 10,
      backgroundColor: colors.primary,
      minHeight: 56,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 22,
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
      fontSize: 28,
      fontWeight: "800",
      marginBottom: Layout.spacingLg,
      color: colors.textPrimary,
      letterSpacing: -0.8,
    },
    modalExerciseContainer: {
      marginBottom: 10,
    },
    modalTitleText: {
      color: colors.textPrimary,
      fontSize: wp("5%"),
      fontWeight: "700",
      marginBottom: 10,
    },
    modalExerciseText: {
      color: colors.textPrimary,
      fontSize: wp("3%"),
      marginBottom: 5,
    },
    modalExerciseDescription: {
      color: colors.textPrimary,
      fontSize: wp("3%"),
      marginBottom: 15,
    },
    modalInput: {
      minHeight: 56,
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "400",
      backgroundColor: colors.background,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: "#EAF0F7",
      paddingHorizontal: 17,
      marginBottom: Layout.spacingLg,
    },
    modalOptionRow: {
      flexDirection: "row",
      gap: 12,
      marginBottom: Layout.spacingXl,
    },
    modalOption: {
      flex: 1,
      minHeight: 56,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: "#EAF0F7",
      paddingHorizontal: 12,
    },
    modalOptionSelected: {
      backgroundColor: colors.primaryLight,
      borderColor: colors.primary,
    },
    modalOptionText: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "600",
    },
    modalButtonRow: {
      flexDirection: "row",
      justifyContent: "flex-end",
      gap: 12,
    },
    modalCancelText: {
      color: colors.textSecondary,
      fontSize: 17,
      fontWeight: "600",
    },
    modalSaveButton: {
      backgroundColor: colors.primary,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.18,
      shadowRadius: 10,
      elevation: 5,
    },
    modalSaveText: {
      color: "#FFFFFF",
      fontSize: 17,
      fontWeight: "600",
    },

    // Auth & Links
    forgotPassword: {
      textAlign: "right",
      color: colors.primary,
      marginBottom: Layout.spacingLg,
    },
    signUpContainer: {
      flexDirection: "row",
      justifyContent: "center",
      marginTop: Layout.spacingLg,
    },
    accountText: {
      color: colors.textSecondary,
    },
    signUpText: {
      color: colors.primary,
      fontWeight: "600",
    },
    loginRow: {
      flexDirection: "row",
      justifyContent: "center",
      marginTop: Layout.spacingLg,
    },
    loginPrompt: {
      color: colors.textSecondary,
    },
    loginLink: {
      color: colors.primary,
      fontWeight: "600",
    },

    // Messaging & Chat
    messageContainer: {
      marginLeft: 10,
      marginRight: 10,
      flexDirection: "column",
      paddingVertical: 30,
      alignItems: "center",
    },
    messages: {
      width: "85%",
      marginBottom: 10,
      padding: 10,
    },
    userMessages: {
      alignSelf: "flex-end",
      borderRadius: Layout.borderRadiusLg,
      backgroundColor: colors.userMessage,
    },
    coachMessages: {
      borderRadius: Layout.borderRadiusLg,
    },
    textInput: {
      minHeight: 40,
      maxHeight: 120,
      backgroundColor: colors.textInput,
      borderRadius: 20,
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 10,
      fontSize: 16,
      width: "85%",
    },
    sendButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: "center",
      alignItems: "center",
    },
    messageText: {
      color: colors.textSecondary,
      fontSize: 16,
    },

    // Contextual Text Formatting
    categoryText: {
      paddingTop: 10,
      justifyContent: "space-between",
      width: "100%",
    },
    dayText: {
      color: colors.textSecondary,
      fontSize: 16,
      fontWeight: "700",
      letterSpacing: 0.8,
      marginBottom: 15,
    },
    startTimeText: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: "600",
      letterSpacing: -0.5,
    },
    buttonTextTitle: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "600",
    },
    buttonTextSubtitle: {
      color: colors.textSecondary,
      fontSize: 14,
    },
    boldText: {
      fontWeight: "700",
      color: colors.textPrimary,
    },
    durationRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 12,
      gap: 9,
    },
    durationText: {
      color: colors.textSecondary,
      fontSize: 17,
      fontWeight: "400",
    },

    // Contextual Dividers & Menus
    cardDivider: {
      width: 1,
      alignSelf: "stretch",
      backgroundColor: "#E2E9F2",
      marginRight: 16,
    },
    menuBackdrop: {
      flex: 1,
    },
    menu: {
      position: "absolute",
      right: Layout.screenPadding + 10,
      minWidth: 150,
      backgroundColor: colors.background,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: "#EAF0F7",
      shadowColor: "#243B59",
      shadowOffset: { width: 0, height: 5 },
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
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "500",
    },
    menuDivider: {
      height: 1,
      backgroundColor: "#E2E9F2",
    },
    backButtonText: {
      color: colors.primary,
      fontSize: 30,
      fontWeight: "600",
    },
    category: {
      width: '100%',
      marginBottom: 24,
    },
    pagesTitle: {
      color: colors.textPrimary,
      fontSize: 30,
      fontWeight: "700",
      marginLeft: 10,
      paddingTop: 10,
    },
    pagesTitleBar: {
      marginTop: 5,
      width: '100%',
      height: 100,
      flexDirection: 'row',
      alignItems: 'center',
    },
    categoryTitle: {
      color: colors.textPrimary,
      marginBottom: 2,
      //fontWeight: 'bold',
    },
    buttonText: {
      fontSize: 16,
      color: colors.textPrimary,
    },
    buttonTextSub: {
      fontSize: 14,
      color: colors.textSubtitle,
    },
    // New Styles for the button styling
    buttonIconContainer: {
      position: "absolute",
      left: 7,
    },
    buttonTitleStyle: {
      textAlign: "left",
      flex: 1,
      marginLeft: 35,
      color: colors.textPrimary,
    },
    buttonStyleTop: {
      backgroundColor: colors.primary,
      borderTopLeftRadius: 12,
      borderTopRightRadius: 12,
      height: 50,
    },
    buttonStyleMid: {
      backgroundColor: colors.primary,
      height: 50,
    },
    buttonStyleBot: {
      backgroundColor: colors.primary,
      borderBottomLeftRadius: 12,
      borderBottomRightRadius: 12,
      height: 50,
    },
    buttonStyleStd: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      height: 50,
    },

  // for exercise list
  exerciseListContainer: {
    paddingVertical: 8,
    gap: 5,
  },

  exerciseCountText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.textSecondary || "#666",
  },

  exerciseCountContainer: {
    alignItems: "flex-end",
  },
  exerciseHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  deleteButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "#FFE5E5",
  },
  deleteButtonPressed: {
    opacity: 0.6,
  },
  });

// Use in any screen: const styles = useGlobalStyles();
export function useGlobalStyles() {
  const { colors } = useTheme();
  return useMemo(() => createGlobalStyles(colors), [colors]);
}