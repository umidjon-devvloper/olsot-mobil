/**
 * Professional Design System
 *
 * Aesthetic: "Premium Tech Marketplace"
 * - Dark, sophisticated, with vibrant orange accent
 * - Inspired by Apple, Tesla, Nothing brand
 * - High contrast, clear hierarchy
 */

export const Colors = {
  light: {
    // Surfaces
    background: '#FAFAFA',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    surfaceMuted: '#F4F4F5',

    // Text
    text: '#0A0A0F',
    textSecondary: '#52525B',
    textMuted: '#A1A1AA',
    textInverse: '#FFFFFF',

    // Brand
    primary: '#FF6B35',        // Vibrant orange
    primaryDark: '#E85A28',
    primaryLight: '#FFE5DA',
    primaryGlow: 'rgba(255, 107, 53, 0.15)',

    // Accents
    accent: '#1A1A2E',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#3B82F6',

    // Borders
    border: '#E4E4E7',
    borderStrong: '#D4D4D8',

    // Special
    overlay: 'rgba(0, 0, 0, 0.5)',
    skeleton: '#E4E4E7',
    cardShadow: 'rgba(0, 0, 0, 0.08)',

    // Tab bar
    tabBar: '#FFFFFF',
    tabBarBorder: '#E4E4E7',
    tabBarActive: '#FF6B35',
    tabBarInactive: '#A1A1AA',
  },
  dark: {
    background: '#0A0A0F',
    surface: '#13131A',
    surfaceElevated: '#1C1C24',
    surfaceMuted: '#1F1F28',

    text: '#FAFAFA',
    textSecondary: '#A1A1AA',
    textMuted: '#71717A',
    textInverse: '#0A0A0F',

    primary: '#FF6B35',
    primaryDark: '#E85A28',
    primaryLight: '#3D1F14',
    primaryGlow: 'rgba(255, 107, 53, 0.2)',

    accent: '#FAFAFA',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#3B82F6',

    border: '#27272A',
    borderStrong: '#3F3F46',

    overlay: 'rgba(0, 0, 0, 0.7)',
    skeleton: '#27272A',
    cardShadow: 'rgba(0, 0, 0, 0.5)',

    tabBar: '#13131A',
    tabBarBorder: '#27272A',
    tabBarActive: '#FF6B35',
    tabBarInactive: '#71717A',
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 64,
};

export const Radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  full: 9999,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 34,
  '5xl': 42,
  '6xl': 56,
};

/**
 * Font families - System fonts for best performance & native feel
 * Production'da custom font qo'shsa bo'ladi (SF Pro / Inter alternatives)
 */
export const Fonts = {
  regular: 'System',
  medium: 'System',
  semibold: 'System',
  bold: 'System',
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  heavy: '800' as const,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 12,
  },
  glow: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  }),
};

export const Animation = {
  fast: 200,
  normal: 300,
  slow: 500,
  spring: {
    damping: 18,
    stiffness: 180,
    mass: 0.8,
  },
  springBouncy: {
    damping: 12,
    stiffness: 200,
    mass: 1,
  },
};
