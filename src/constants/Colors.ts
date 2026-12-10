// Must import to use properly
/*
import { useTheme } from "@/components/theme/GetTheme";

const { colors: Colors } = useTheme();
*/

export type ThemeColors = {
  primaryText: string;
  secondaryText: string;
  tertiaryText: string;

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
  coachMessage: string;
  textSubtitle: string;

  shadow: string;
  card: string;
  switchOn: string;
  switchOff: string;
};

export const lightColors: ThemeColors = {
  primaryText: "#172B1D",
  secondaryText: "#637568",
  tertiaryText: "#2D6A3C",

  primary: "#39834A",
  primaryContainer: "#E2F2E5",


  border: "#D8E9DB",
  surface: "#FFFFFF",
  background: "#FAFCFA",


  success: '#22C55E',
  warning: "#D89A27",
  error: '#EF4444',


  // colors for chat page
  textInput: "#F1F5F2",
  userMessage: "#A8D5B0",
  coachMessage: "#397448",
  textSubtitle: "#637568",

  shadow: "#203B28",
  card: "#C8E6CE",
  switchOn: "#39834A",
  switchOff: "#AFC5B3",
};

export const darkColors: ThemeColors = {
  primaryText: "#F4FFF6",
  secondaryText: "#BFD1C2",
  tertiaryText: "#A8D5B0",

  primary: "#77C987",
  primaryContainer: "#244A2D",


  border: "#34483A",
  surface: "#1B241D",
  background: "#101510",


  success: '#22C55E',
  warning: "#D89A27",
  error: '#EF4444',


  // colors for chat page
  textInput: "#25352A",
  userMessage: "#397448",
  coachMessage: "#B7E2BF",
  textSubtitle: "#BFD1C2",

  shadow: "#101A12",
  card: "#24352A",
  switchOn: "#77C987",
  switchOff: "#34483A",
};

const Colors = lightColors;