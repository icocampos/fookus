import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native'

import { useTheme } from '@/theme'

import { Typography } from './typography'

import type { ReactNode } from 'react'
import type { PressableProps, ViewStyle } from 'react-native'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'compact' | 'regular' | 'large'

export interface ButtonProps extends Omit<PressableProps, 'children'> {
  readonly label: string
  readonly variant?: ButtonVariant
  readonly size?: ButtonSize
  readonly leadingIcon?: ReactNode
  readonly trailingIcon?: ReactNode
  readonly loading?: boolean
  readonly fullWidth?: boolean
  readonly className?: string
}

export function Button({
  label,
  variant = 'primary',
  size = 'regular',
  leadingIcon,
  trailingIcon,
  loading = false,
  fullWidth = false,
  disabled = false,
  style,
  ...props
}: ButtonProps) {
  const { theme } = useTheme()
  const isDisabled = disabled || loading
  const palette = getButtonPalette(variant, theme.colors)

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={(state) => [
        styles.base,
        sizeStyles[size],
        fullWidth && styles.fullWidth,
        {
          backgroundColor: palette.background,
          borderColor: palette.border,
          borderRadius: theme.radii.md,
          opacity: isDisabled ? 0.5 : state.pressed ? 0.84 : 1,
          transform: [{ scale: state.pressed && !isDisabled ? 0.985 : 1 }],
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={palette.foreground} />
      ) : (
        <View style={styles.content}>
          {leadingIcon}
          <Typography
            color={palette.textToken}
            numberOfLines={2}
            style={styles.label}
            variant="label"
          >
            {label}
          </Typography>
          {trailingIcon}
        </View>
      )}
    </Pressable>
  )
}

function getButtonPalette(
  variant: ButtonVariant,
  colors: ReturnType<typeof useTheme>['theme']['colors'],
) {
  if (variant === 'secondary') {
    return {
      background: colors.surfaceSubtle,
      border: colors.border,
      foreground: colors.textPrimary,
      textToken: 'textPrimary' as const,
    }
  }

  if (variant === 'ghost') {
    return {
      background: 'transparent',
      border: 'transparent',
      foreground: colors.primary,
      textToken: 'primary' as const,
    }
  }

  if (variant === 'danger') {
    return {
      background: colors.error,
      border: colors.error,
      foreground: colors.textOnPrimary,
      textToken: 'textOnPrimary' as const,
    }
  }

  return {
    background: colors.primary,
    border: colors.primary,
    foreground: colors.textOnPrimary,
    textToken: 'textOnPrimary' as const,
  }
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    minWidth: 48,
  },
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  label: {
    flexShrink: 1,
    textAlign: 'center',
  },
})

const sizeStyles: Readonly<Record<ButtonSize, ViewStyle>> = {
  compact: {
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  regular: {
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  large: {
    minHeight: 56,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
}
