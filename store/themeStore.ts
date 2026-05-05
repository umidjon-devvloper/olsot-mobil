import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';
import { Config } from '../constants/config';
import { Colors } from '../constants/theme';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeState {
  mode: ThemeMode;
  isDark: boolean;
  colors: typeof Colors.light;

  initialize: () => Promise<void>;
  setMode: (mode: ThemeMode) => Promise<void>;
}

const computeIsDark = (mode: ThemeMode): boolean => {
  if (mode === 'system') {
    return Appearance.getColorScheme() === 'dark';
  }
  return mode === 'dark';
};

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: 'system',
  isDark: Appearance.getColorScheme() === 'dark',
  colors: Appearance.getColorScheme() === 'dark' ? Colors.dark : Colors.light,

  initialize: async () => {
    try {
      const saved = (await AsyncStorage.getItem(Config.STORAGE.THEME)) as ThemeMode | null;
      const mode = saved || 'system';
      const isDark = computeIsDark(mode);
      set({
        mode,
        isDark,
        colors: isDark ? Colors.dark : Colors.light,
      });

      // System theme o'zgarishini kuzatish
      Appearance.addChangeListener(({ colorScheme }) => {
        if (get().mode === 'system') {
          const newIsDark = colorScheme === 'dark';
          set({
            isDark: newIsDark,
            colors: newIsDark ? Colors.dark : Colors.light,
          });
        }
      });
    } catch (e) {
      // ignore
    }
  },

  setMode: async (mode) => {
    const isDark = computeIsDark(mode);
    set({ mode, isDark, colors: isDark ? Colors.dark : Colors.light });
    await AsyncStorage.setItem(Config.STORAGE.THEME, mode);
  },
}));
