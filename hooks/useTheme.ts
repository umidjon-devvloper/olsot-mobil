import { useThemeStore } from '../store/themeStore';

/**
 * Komponentlarda theme'dan foydalanish uchun shortcut
 *
 * Misol:
 * const { colors, isDark } = useTheme();
 */
export const useTheme = () => {
  const { colors, isDark, mode } = useThemeStore();
  return { colors, isDark, mode };
};
