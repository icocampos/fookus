import { Pressable, StyleSheet, View } from 'react-native'

import { Typography } from '@/components/ui/typography'
import { useTheme } from '@/theme'

import type { ReactNode } from 'react'
import type { PressableProps } from 'react-native'

export interface SessionCardProps extends Omit<
  PressableProps,
  'children' | 'accessibilityLabel'
> {
  readonly title: string
  readonly durationLabel: string
  readonly statusLabel: string
  readonly metadataLabel?: string
  readonly accessibilityLabel: string
  readonly icon?: ReactNode
  readonly trailingAccessory?: ReactNode
  readonly className?: string
}

export function SessionCard({
  title,
  durationLabel,
  statusLabel,
  metadataLabel,
  accessibilityLabel,
  icon,
  trailingAccessory,
  disabled,
  style,
  className,
  ...props
}: SessionCardProps) {
  const { theme } = useTheme()

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: Boolean(disabled) }}
      {...(props.onPress ? { accessibilityRole: 'button' as const } : {})}
      {...(className ? { className } : {})}
      disabled={disabled || !props.onPress}
      style={(state) => [
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
          opacity: disabled ? 0.5 : state.pressed ? 0.76 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...props}
    >
      <View style={styles.content}>
        {icon ? (
          <View
            style={[
              styles.icon,
              {
                backgroundColor: theme.colors.primarySubtle,
                borderRadius: theme.radii.md,
              },
            ]}
          >
            {icon}
          </View>
        ) : null}
        <View style={styles.copy}>
          <Typography numberOfLines={1} variant="label">
            {title}
          </Typography>
          <Typography color="textSecondary" numberOfLines={1} variant="caption">
            {statusLabel}
          </Typography>
        </View>
        <View style={styles.aside}>
          <View style={styles.durationActions}>
            <Typography tabularNumbers variant="label">
              {durationLabel}
            </Typography>
            {trailingAccessory ? (
              <View style={styles.trailing}>{trailingAccessory}</View>
            ) : null}
          </View>
          {metadataLabel ? (
            <Typography
              align="right"
              color="textMuted"
              numberOfLines={1}
              variant="caption"
            >
              {metadataLabel}
            </Typography>
          ) : null}
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    minHeight: 96,
    overflow: 'hidden',
  },
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 14,
    minHeight: 96,
    paddingHorizontal: 16,
    paddingVertical: 12,
    width: '100%',
  },
  copy: {
    flex: 1,
    gap: 5,
    minWidth: 0,
  },
  icon: {
    alignItems: 'center',
    flexShrink: 0,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  aside: {
    alignItems: 'flex-end',
    flexShrink: 0,
    gap: 4,
    maxWidth: '46%',
  },
  durationActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  trailing: { marginRight: -10 },
})
