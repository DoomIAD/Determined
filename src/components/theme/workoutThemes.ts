import { useTheme } from "@/components/theme/GetTheme";
import { ThemeColors } from "@/constants/Colors";
import { Layout } from "@/constants/Layout";
import { useMemo } from "react";
import { StyleSheet } from "react-native";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp
} from "react-native-responsive-screen";

export const createWorkoutStyles = (Colors: ThemeColors) =>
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

  title: {
    color: Colors.primaryText,
    fontSize: 38,
    fontWeight: "800",
    letterSpacing: -1.2,
    marginBottom: Layout.spacingSm,
  },

  subtitle: {
    color: Colors.secondaryText,
    fontSize: 19,
    fontWeight: "400",
  },

  calendarButton: {
    color: Colors.primaryText,
    paddingTop: 0,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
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

  // Workout text styles retained for compatibility.
  buttonTextTitle: {
    color: Colors.primaryText,
    fontSize: 16,
    fontWeight: "600",
  },

  buttonTextSubtitle: {
    color: Colors.secondaryText,
    fontSize: 14,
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

  activeWorkoutCard: {
    minHeight: 100,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 22,
    paddingHorizontal: 17,
    marginBottom: 50,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.05,
    shadowRadius: 9,
    elevation: 2,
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

  // Trash button
  trashButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.surface, // tinted with your shadow color
    justifyContent: "center",
    paddingHorizontal: Layout.screenPadding,
  },

  modalCard: {
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 22,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.05,
    shadowRadius: 9,
    elevation: 2,
  },

  modalTitle: {
    color: Colors.primaryText,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.8,
    marginBottom: Layout.spacingLg,
  },

  modalInput: {
    minHeight: 56,
    color: Colors.primaryText,
    fontSize: 17,
    fontWeight: "400",
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: Colors.border,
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
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
  },

  modalOptionSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.border,
  },

  modalOptionText: {
    color: Colors.primaryText,
    fontSize: 17,
    fontWeight: "600",
  },

  modalButtonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },

  modalButton: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
    paddingHorizontal: 22,
  },

  modalCancelText: {
    color: Colors.secondaryText,
    fontSize: 17,
    fontWeight: "600",
  },

  modalSaveButton: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },

  modalSaveText: {
    color: Colors.primaryText,
    fontSize: 17,
    fontWeight: "600",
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
  itemSelectTextActive: {
    color: Colors.surface,
  },
  categorySelection: {
    paddingBottom: 10,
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

  emptyScheduleContainer: {
  flex: 1,
  justifyContent: "center",
  alignItems: "center",
  padding: 20,
},
emptyScheduleText: {
  color: Colors.primaryText,
  fontSize: 16,
  textAlign: "center",
  marginBottom: 16,
},
emptyScheduleButton: {
  backgroundColor: Colors.primary,
  paddingVertical: 12,
  paddingHorizontal: 20,
  borderRadius: 10,
},
emptyScheduleButtonText: {
  color: Colors.primaryContainer,
  fontSize: 15,
  fontWeight: "600",
},

noSchedulesContainer: {
  flex: 1,
  justifyContent: "center",
  alignItems: "center",
  paddingHorizontal: 32,
},
noSchedulesTitle: {
  color: Colors.primaryText,
  fontSize: 18,
  fontWeight: "600",
  marginTop: 12,
  marginBottom: 6,
  textAlign: "center",
},
noSchedulesSubtitle: {
  color: Colors.secondaryText,
  fontSize: 14,
  textAlign: "center",
  lineHeight: 20,
},
  })

// Use in any screen: const styles = useWorkoutStyles();
export function useWorkoutStyles() {
  const { colors } = useTheme();
  return useMemo(() => createWorkoutStyles(colors), [colors]);
}