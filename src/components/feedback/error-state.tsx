import { StyleSheet, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { Typography } from '@/components/ui/typography'
import { useTheme } from '@/theme'

import type { ReactNode } from 'react'

export interface ErrorStateProps {
  readonly title: string
  readonly message?: string
  readonly icon?: ReactNode
  readonly retryLabel?: string
  readonly onRetry?: () => void
  readonly className?: string
}

export function ErrorState({
  title,
  message,
  icon,
  retryLabel,
  onRetry,
  className,
}: ErrorStateProps) {
  const { theme } = useTheme()
  const canRetry = Boolean(retryLabel && onRetry)

  return (
    <View
      accessibilityLiveRegion="polite"
      {...(className ? { className } : {})}
      style={styles.container}
    >
      {icon ? (
        <View
          style={[
            styles.indicator,
            {
              backgroundColor: theme.colors.errorSubtle,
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
        {message ? (
          <Typography align="center" color="textSecondary">
            {message}
          </Typography>
        ) : null}
      </View>
      {canRetry ? (
        <Button
          label={retryLabel ?? ''}
          onPress={onRetry}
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
  indicator: {
    alignItems: 'center',
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
})
