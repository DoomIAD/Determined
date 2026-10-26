import { darkColors, lightColors, ThemeColors } from '@/constants/Colors';
import { getTheme, updateTheme } from '@/db/settings';
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';
import { useColorScheme } from 'react-native';

// Matches the values stored in settings.theme ("default" = follow the device)
export type ThemePreference = 'light' | 'dark' | 'default';

type ThemeContextValue = {
  colors: ThemeColors;
  isDark: boolean;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme(); // 'light' | 'dark' | null
  const [preference, setPreferenceState] = useState<ThemePreference>('default');
  const [loaded, setLoaded] = useState(false);

  // Load the saved choice once on startup (null or no row = "default")
  useEffect(() => {
    getTheme()
      .then((saved) => setPreferenceState(saved ?? 'default'))
      .catch((e) => console.warn('Could not load theme', e))
      .finally(() => setLoaded(true));
  }, []);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next); // update the UI immediately
    updateTheme(next).catch((e) => console.warn('Could not save theme', e));
  }, []);

  const isDark =
    preference === 'default' ? systemScheme === 'dark' : preference === 'dark';

  const value = useMemo(
    () => ({
      colors: isDark ? darkColors : lightColors,
      isDark,
      preference,
      setPreference,
    }),
    [isDark, preference, setPreference]
  );

  // Avoid a flash of the wrong theme while the saved choice loads
  if (!loaded) return null;

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}