import { Pressable, StyleSheet } from 'react-native'

import { useTheme } from '@/theme'

import type { ReactNode } from 'react'
import type { PressableProps } from 'react-native'

export interface IconButtonProps extends Omit<PressableProps, 'children'> {
  readonly icon: ReactNode
  readonly accessibilityLabel: string
  readonly selected?: boolean
  readonly className?: string
}

export function IconButton({
  icon,
  selected = false,
  disabled = false,
  style,
  ...props
}: IconButtonProps) {
  const { theme } = useTheme()

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      hitSlop={4}
      style={(state) => [
        styles.button,
        {
          backgroundColor: selected
            ? theme.colors.primarySubtle
            : state.pressed
              ? theme.colors.surfaceSubtle
              : theme.colors.surface,
          borderColor: selected ? theme.colors.primary : theme.colors.border,
          borderRadius: theme.radii.full,
          opacity: disabled ? 0.45 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...props}
    >
      {icon}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
})
