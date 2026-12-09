import { useTheme } from "@/components/theme/GetTheme";
import { ThemeColors } from "@/constants/Colors";
import { Layout } from "@/constants/Layout";
import { useMemo } from "react";
import { StyleSheet } from "react-native";

export const createProfileStyles = (Colors: ThemeColors) =>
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
    paddingBottom: 110,
  },
  title: {
    color: Colors.primaryText,
    fontSize: 30,
    fontWeight: "700",
    marginLeft: 10,
    paddingTop: 10,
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
    marginTop: 5,
    width: '100%',
    height: 100,
    flexDirection: 'row',
    alignItems: 'center',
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