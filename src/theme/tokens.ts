import type { TextStyle, ViewStyle } from 'react-native'

export type ResolvedColorScheme = 'light' | 'dark'
export type ThemePreference = ResolvedColorScheme | 'system'

export interface SemanticColors {
  readonly background: string
  readonly surface: string
  readonly surfaceElevated: string
  readonly surfaceSubtle: string
  readonly primary: string
  readonly primaryPressed: string
  readonly primarySubtle: string
  readonly secondary: string
  readonly secondarySubtle: string
  readonly break: string
  readonly breakSubtle: string
  readonly blocker: string
  readonly blockerSubtle: string
  readonly textPrimary: string
  readonly textSecondary: string
  readonly textMuted: string
  readonly textOnPrimary: string
  readonly border: string
  readonly borderStrong: string
  readonly error: string
  readonly errorSubtle: string
  readonly success: string
  readonly successSubtle: string
  readonly warning: string
  readonly disabled: string
  readonly overlay: string
  readonly shadow: string
  readonly focusRing: string
}

export interface ThemeTokens {
  readonly scheme: ResolvedColorScheme
  readonly colors: SemanticColors
  readonly spacing: typeof spacing
  readonly radii: typeof radii
  readonly typography: typeof typography
  readonly sizes: typeof sizes
  readonly shadows: {
    readonly subtle: ViewStyle
    readonly elevated: ViewStyle
  }
}

export const spacing = {
  none: 0,
  xxs: 2,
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
} as const

export const radii = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 999,
} as const

export const sizes = {
  minimumTouchTarget: 48,
  compactTouchTarget: 44,
  contentMaxWidth: 720,
  iconSmall: 18,
  iconMedium: 22,
  iconLarge: 28,
} as const

export const typography = {
  display: {
    fontSize: 52,
    lineHeight: 60,
    fontWeight: '700',
    letterSpacing: -1.6,
  },
  titleLarge: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '700',
    letterSpacing: -0.7,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  heading: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  bodyLarge: {
    fontSize: 17,
    lineHeight: 25,
    fontWeight: '400',
    letterSpacing: 0,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
    letterSpacing: 0,
  },
  label: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  caption: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  timer: {
    fontSize: 64,
    lineHeight: 72,
    fontWeight: '600',
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
  },
} as const satisfies Readonly<Record<string, TextStyle>>

const lightColors: SemanticColors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceSubtle: '#F1F5F9',
  primary: '#2563EB',
  primaryPressed: '#1D4ED8',
  primarySubtle: '#DBEAFE',
  secondary: '#4F46E5',
  secondarySubtle: '#E0E7FF',
  break: '#0D9488',
  breakSubtle: '#CCFBF1',
  blocker: '#4F46E5',
  blockerSubtle: '#E0E7FF',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#526277',
  textOnPrimary: '#2563EB',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  error: '#DC2626',
  errorSubtle: '#FEE2E2',
  success: '#0D9488',
  successSubtle: '#CCFBF1',
  warning: '#B45309',
  disabled: '#94A3B8',
  overlay: 'rgba(15, 23, 42, 0.48)',
  shadow: '#0F172A',
  focusRing: '#2563EB',
}

const darkColors: SemanticColors = {
  background: '#0F172A',
  surface: '#1E293B',
  surfaceElevated: '#263449',
  surfaceSubtle: '#172033',
  primary: '#38BDF8',
  primaryPressed: '#7DD3FC',
  primarySubtle: '#082F49',
  secondary: '#818CF8',
  secondarySubtle: '#1E1B4B',
  break: '#2DD4BF',
  breakSubtle: '#042F2E',
  blocker: '#818CF8',
  blockerSubtle: '#1E1B4B',
  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  textOnPrimary: '#38BDF8',
  border: '#334155',
  borderStrong: '#475569',
  error: '#F87171',
  errorSubtle: '#461C24',
  success: '#2DD4BF',
  successSubtle: '#042F2E',
  warning: '#FBBF24',
  disabled: '#64748B',
  overlay: 'rgba(2, 6, 23, 0.72)',
  shadow: '#000000',
  focusRing: '#38BDF8',
}

function createShadows(
  scheme: ResolvedColorScheme,
  shadowColor: string,
): ThemeTokens['shadows'] {
  const darkOpacityScale = scheme === 'dark' ? 1.4 : 1

  return {
    subtle: {
      shadowColor,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06 * darkOpacityScale,
      shadowRadius: 8,
      elevation: 2,
    },
    elevated: {
      shadowColor,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12 * darkOpacityScale,
      shadowRadius: 20,
      elevation: 6,
    },
  }
}

function createTheme(
  scheme: ResolvedColorScheme,
  colors: SemanticColors,
): ThemeTokens {
  return {
    scheme,
    colors,
    spacing,
    radii,
    typography,
    sizes,
    shadows: createShadows(scheme, colors.shadow),
  }
}

export const lightTheme = createTheme('light', lightColors)
export const darkTheme = createTheme('dark', darkColors)

export const themes: Readonly<Record<ResolvedColorScheme, ThemeTokens>> = {
  light: lightTheme,
  dark: darkTheme,
}
