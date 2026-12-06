import { StyleSheet, View } from 'react-native'

import { useTheme } from '@/theme'

import type { ViewProps } from 'react-native'

export type CardElevation = 'flat' | 'subtle' | 'elevated'

export interface CardProps extends ViewProps {
  readonly elevation?: CardElevation
  readonly padded?: boolean
  readonly className?: string
}

export function Card({
  elevation = 'flat',
  padded = true,
  style,
  children,
  ...props
}: CardProps) {
  const { theme } = useTheme()

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor:
            elevation === 'elevated'
              ? theme.colors.surfaceElevated
              : theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
        },
        elevation !== 'flat' && theme.shadows[elevation],
        padded && styles.padded,
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
  },
  padded: {
    padding: 16,
  },
})
