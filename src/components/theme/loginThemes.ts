import { useTheme } from "@/components/theme/GetTheme";
import { ThemeColors } from "@/constants/Colors";
import { Layout } from "@/constants/Layout";
import { useMemo } from "react";
import { StyleSheet } from "react-native";

export const createLoginStyles = (Colors: ThemeColors) =>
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
        backgroundColor: Colors.secondaryText,
    },
  })

// Use in any screen: const styles = useLoginStyles();
export function useLoginStyles() {
  const { colors } = useTheme();
  return useMemo(() => createLoginStyles(colors), [colors]);
}