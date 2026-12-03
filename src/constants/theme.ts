import { Platform } from 'react-native';

export const Palette = {
  primary: '#183D35',
  primaryDark: '#102A24',
  primaryLight: '#E8F1ED',
  secondary: '#47796A',
  secondaryLight: '#EEF5F2',
  accent: '#A8C5B5',
  accentMuted: '#D8E7DE',
  background: '#F5F7F5',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  border: '#E5EAE6',
  borderLight: '#EFF2F0',
  textPrimary: '#202B26',
  textSecondary: '#7A8780',
  textMuted: '#9BA7A1',
  danger: '#D9534F',
  dangerLight: '#FDECEB',
  warning: '#D99A35',
  warningLight: '#FEF5E7',
  success: '#2D8A61',
  successLight: '#E9F6F0',
  info: '#2C6E8A',
  infoLight: '#EAF3F7',
} as const;

export const Colors = {
  light: {
    primary: Palette.primary,
    secondary: Palette.secondary,
    accent: Palette.accent,
    background: Palette.background,
    surface: Palette.surface,
    border: Palette.border,
    text: Palette.textPrimary,
    textSecondary: Palette.textSecondary,
    textMuted: Palette.textMuted,
    danger: Palette.danger,
    warning: Palette.warning,
    success: Palette.success,
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
  },
  dark: {
    primary: Palette.accent,
    secondary: Palette.secondary,
    accent: Palette.primary,
    background: '#121816',
    surface: '#1A2320',
    border: '#283631',
    text: '#F5F7F5',
    textSecondary: '#A8B4AE',
    textMuted: '#687770',
    danger: '#E57373',
    warning: '#FFB74D',
    success: '#81C784',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Typography = {
  headingXL: {
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 34,
    color: Palette.textPrimary,
    letterSpacing: -0.5,
  },
  headingL: {
    fontSize: 22,
    fontWeight: '700' as const,
    lineHeight: 28,
    color: Palette.textPrimary,
    letterSpacing: -0.3,
  },
  headingM: {
    fontSize: 18,
    fontWeight: '600' as const,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  headingS: {
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  bodyL: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
    color: Palette.textPrimary,
  },
  bodyM: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
  bodyS: {
    fontSize: 13,
    fontWeight: '400' as const,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 16,
    color: Palette.textSecondary,
  },
  badge: {
    fontSize: 11,
    fontWeight: '600' as const,
    lineHeight: 14,
    letterSpacing: 0.2,
  },
  button: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 20,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  full: 9999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

export const Shadows = {
  sm: Platform.select({
    ios: {
      shadowColor: '#183D35',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
    },
    android: {
      elevation: 1,
    },
    default: {
      shadowColor: '#183D35',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
    },
  }),
  card: Platform.select({
    ios: {
      shadowColor: '#183D35',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
    },
    android: {
      elevation: 2,
    },
    default: {
      shadowColor: '#183D35',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
    },
  }),
  elevated: Platform.select({
    ios: {
      shadowColor: '#183D35',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 14,
    },
    android: {
      elevation: 4,
    },
    default: {
      shadowColor: '#183D35',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 14,
    },
  }),
};
