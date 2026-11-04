import { useTheme } from "@/components/theme/GetTheme";
import { ThemeColors } from "@/constants/Colors";
import { Layout } from "@/constants/Layout";
import { useMemo } from "react";
import { StyleSheet } from "react-native";

export const createCoachStyles = (Colors: ThemeColors) =>
  StyleSheet.create({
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

  sectionTitle: {
    color: Colors.primaryText,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: Layout.spacingMd,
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

  buttonHovered: {
    backgroundColor: Colors.primary,
  },

  exerciseInput: {
  backgroundColor: Colors.surface,
  borderColor: Colors.border,
  borderWidth: 1,
  borderRadius: Layout.borderRadiusLg,
  padding: Layout.spacingMd,
  marginBottom: Layout.spacingMd,
  color: Colors.primaryText,
  fontSize: 16,
},

analysisCard: {
  backgroundColor: Colors.surface,
  borderRadius: Layout.borderRadiusLg,
  padding: Layout.spacingLg,
  marginBottom: Layout.spacingXl,
},

analysisText: {
  color: Colors.secondaryText,
  fontSize: 14,
  lineHeight: 22,
  marginBottom: Layout.spacingSm,
},

scoreText: {
  color: Colors.primary,
  fontSize: 26,
  fontWeight: "700",
  marginBottom: Layout.spacingMd,
},

resultHeading: {
  color: Colors.primaryText,
  fontSize: 17,
  fontWeight: "700",
  marginTop: Layout.spacingMd,
  marginBottom: Layout.spacingSm,
},

errorText: {
  color: Colors.error,
  fontSize: 14,
  lineHeight: 20,
},
container: {
    flex: 1,
  },
  //   back btn styles
  backButtonContainer: {
    flexDirection: "row",
    marginTop: 40,
    marginBottom: 20,
  },

  backIcon: {
    color: Colors.primary,
    marginRight: 8,
    alignSelf: "center",
  },
  backText: {
    fontSize: 16,
    color: Colors.primary,
    alignSelf: "center",
  },

  //   message container
  messageContainer: {
    marginLeft: 10,
    marginRight: 10,
    flexDirection: "column",
  },
  messages: {
    width: "85%",
    marginBottom: 10,
    padding: 10,
  },
  userMessages: {
    color: Colors.textInput,
    alignSelf: "flex-end",
    borderRadius: Layout.borderRadiusLg,
    backgroundColor: Colors.userMessage,
  },
  coachMessages: {
    color: Colors.textInput,
    borderRadius: Layout.borderRadiusLg,
    backgroundColor: Colors.coachMessage,
  },

  textInput: {
    minHeight: 40,
    maxHeight: 120,
    backgroundColor: Colors.textInput,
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
  })

// Use in any screen: const styles = useCoacStyles();
export function useCoachStyles() {
  const { colors } = useTheme();
  return useMemo(() => createCoachStyles(colors), [colors]);
}