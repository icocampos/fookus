import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native'

import { useTheme } from '@/theme'

import { Typography } from './typography'

import type { ReactNode } from 'react'
import type { PressableProps, ViewStyle } from 'react-native'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'compact' | 'regular' | 'large' | 'hero'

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
          backgroundColor: state.pressed
            ? palette.pressedBackground
            : palette.background,
          borderColor: palette.border,
          borderRadius: theme.radii.md,
          opacity: isDisabled ? 0.58 : 1,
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
            style={[
              styles.label,
              size === 'hero' && styles.heroLabel,
              { color: palette.foreground },
            ]}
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
      pressedBackground: colors.border,
      border: colors.borderStrong,
      foreground: colors.textPrimary,
      textToken: 'textPrimary' as const,
    }
  }

  if (variant === 'ghost') {
    return {
      background: 'transparent',
      pressedBackground: colors.primarySubtle,
      border: 'transparent',
      foreground: colors.primary,
      textToken: 'primary' as const,
    }
  }

  if (variant === 'danger') {
    return {
      background: colors.error,
      pressedBackground: colors.error,
      border: colors.error,
      foreground: colors.textOnPrimary,
      textToken: 'textOnPrimary' as const,
    }
  }

  return {
    background: colors.primary,
    pressedBackground: colors.primaryPressed,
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
  heroLabel: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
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
  hero: {
    minHeight: 64,
    paddingHorizontal: 28,
    paddingVertical: 16,
  },
}
