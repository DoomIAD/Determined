import { useTheme } from "@/components/theme/GetTheme";
import { ThemeColors } from "@/constants/Colors";
import { Layout } from "@/constants/Layout";
import { useMemo } from "react";
import { StyleSheet } from "react-native";

export const createHomeStyles = (Colors: ThemeColors) =>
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
    paddingTop: Layout.spacingXl,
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

  title: {
    color: Colors.primaryText,
    fontSize: 32,
    fontWeight: "700",
  },

  subtitle: {
    color: Colors.primaryText,
    fontSize: 15,
    fontWeight: "700",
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
    //marginHorizontal: 4,
    flexDirection: 'row',
    alignItems: 'center',
    //justifyContent: 'space-between',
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