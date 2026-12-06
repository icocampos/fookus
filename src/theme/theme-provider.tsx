import { createContext, useContext, useEffect, useMemo } from 'react'
import { Appearance, useColorScheme } from 'react-native'

import {
  themes,
  type ResolvedColorScheme,
  type ThemePreference,
  type ThemeTokens,
} from './tokens'

import type { PropsWithChildren } from 'react'

export interface ThemeContextValue {
  readonly preference: ThemePreference
  readonly colorScheme: ResolvedColorScheme
  readonly theme: ThemeTokens
}

interface ThemeProviderProps extends PropsWithChildren {
  readonly preference: ThemePreference
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ preference, children }: ThemeProviderProps) {
  const systemColorScheme = useColorScheme()
  const colorScheme = resolveColorScheme(preference, systemColorScheme)
  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      colorScheme,
      theme: themes[colorScheme],
    }),
    [colorScheme, preference],
  )

  useEffect(() => {
    Appearance.setColorScheme(preference === 'system' ? 'auto' : preference)
  }, [preference])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext)

  if (!value) {
    throw new Error('useTheme must be used within ThemeProvider')
  }

  return value
}

export function resolveColorScheme(
  preference: ThemePreference,
  systemColorScheme: 'light' | 'dark' | null | undefined,
): ResolvedColorScheme {
  if (preference !== 'system') {
    return preference
  }

  return systemColorScheme === 'dark' ? 'dark' : 'light'
}
