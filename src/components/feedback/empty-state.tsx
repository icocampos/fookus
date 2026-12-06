import { StyleSheet, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Typography } from '@/components/ui/typography'
import { useTheme } from '@/theme'

import type { ReactNode } from 'react'

export interface EmptyStateProps {
  readonly title: string
  readonly description?: string
  readonly icon?: ReactNode
  readonly actionLabel?: string
  readonly onAction?: () => void
  readonly className?: string
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  const { theme } = useTheme()
  const canShowAction = Boolean(actionLabel && onAction)

  return (
    <View {...(className ? { className } : {})} style={styles.container}>
      {icon ? (
        <View
          style={[
            styles.icon,
            {
              backgroundColor: theme.colors.primarySubtle,
              borderRadius: theme.radii.full,
            },
          ]}
        >
          {icon}
        </View>
      ) : null}
      <View style={styles.copy}>
        <Typography align="center" variant="heading">
          {title}
        </Typography>
        {description ? (
          <Typography align="center" color="textSecondary">
            {description}
          </Typography>
        ) : null}
      </View>
      {canShowAction ? (
        <Button
          label={actionLabel ?? ''}
          onPress={onAction}
          variant="secondary"
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 20,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  copy: {
    gap: 8,
    maxWidth: 360,
  },
  icon: {
    alignItems: 'center',
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
})
