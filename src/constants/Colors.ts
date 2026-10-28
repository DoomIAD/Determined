// Must import to use properly
/*
import { useTheme } from "@/components/theme/GetTheme";

const { colors: Colors } = useTheme();
*/

export type ThemeColors = {
  primaryText: string;
  secondaryText: string;

  primary: string;
  primaryContainer: string;

  border: string;
  surface: string;
  background: string;

  success: string;
  warning: string;
  error: string;

  // colors for chat page
  textInput: string;
  userMessage: string;
  textSubtitle: string;

  shadow: string;
  card: string;
};

export const lightColors: ThemeColors = {
  primaryText: "#1F1635",
  secondaryText: "#6B6478",

  primary: "#6D28D9",
  primaryContainer: "#EDE9FE",


  border: "#E5E0EF",
  surface: "#FFFFFF",
  background: "#FAF9FF",


  success: '#22C55E',
  warning: "#D89A27",
  error: '#EF4444',


  // colors for chat page
  textInput: "#F3F4F6",
  userMessage: "#ae8be6",
  textSubtitle: "#6B6478",

  shadow: "#243B59",
  card: "#d1bef0",
};

export const darkColors: ThemeColors = {
  primaryText: "#F7F2FF",
  secondaryText: "#C4BBD3",

  primary: "#B69CFF",
  primaryContainer: "#382568",


  border: "#3A3348",
  surface: "#201B2B",
  background: "#12101A",


  success: '#22C55E',
  warning: "#D89A27",
  error: '#EF4444',


  // colors for chat page
  textInput: "#382568",
  userMessage: "#ae8be6",
  textSubtitle: "#C4BBD3",

  shadow: "#201620",
  card: "#28242e",
};

export const Colors = lightColors;