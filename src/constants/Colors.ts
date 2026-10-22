export type ThemeColors = {
  background: string;
  surface: string;

  primary: string;
  secondary: string;
  primaryLight: string;
  primaryLight2: string;
  primaryLight3: string;

  deleteRed: string;

  textPrimary: string;
  textSecondary: string;

  border: string;

  success: string;
  warning: string;
  error: string;

  // colors for chat page
  textInput: string;
  userMessage: string;
  
  //New ones
  textSubtitle: string;
};

export const lightColors: ThemeColors = {
  background: "#FFFFFF",
  surface: "#F7F7F7",

  primary: "#7C5CE7",
  secondary: "#c0bfbc",
  primaryLight: "#EEE9FF",
  primaryLight2: "#ad97f5",
  primaryLight3: "#b5a4e9",

  deleteRed: "#c83333",

  textPrimary: "#1A1A1A",
  textSecondary: "#6B6B6B",

  border: "#D9D9D9",

  success: "#2E9E5B",
  warning: "#D89A27",
  error: "#D64545",

  // colors for chat page
  textInput: "#F3F4F6",
  userMessage: "#6b96f1",
  textSubtitle: "#353535",
};

export const darkColors: ThemeColors = {
  background: "#0B1220",
  surface: "#161F30",

  primary: "#362b5a",
  secondary: "#c0bfbc",
  primaryLight: "#EEE9FF", // unchanged: check where this is used
  primaryLight2: "#ad97f5", // unchanged: check where this is used
  primaryLight3: "#b5a4e9", // unchanged: check where this is used

  deleteRed: "#c83333",

  // Changed: these were the light-theme values (dark text on a dark background)
  textPrimary: "#F2F2F2",
  textSecondary: "#A3A3A3",

  border: "#2A3448", // changed: was the light-theme border

  success: "#2E9E5B",
  warning: "#D89A27",
  error: "#D64545",

  // colors for chat page
  textInput: "#1E293B", // changed: was a near-white input background
  userMessage: "#6b96f1",
  textSubtitle: "#353434",
};

// Legacy export: screens that still do `import { Colors } from "../constants/Colors"`
// keep working (always light) until you convert them to useTheme().
export const Colors = lightColors;