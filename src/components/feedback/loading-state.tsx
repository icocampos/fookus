import { ActivityIndicator, StyleSheet, View } from 'react-native'

import { Typography } from '@/components/ui/typography'
import { useTheme } from '@/theme'

export interface LoadingStateProps {
  readonly label: string
  readonly className?: string
}

export function LoadingState({ label, className }: LoadingStateProps) {
  const { theme } = useTheme()

  return (
    <View
      accessibilityLabel={label}
      accessibilityLiveRegion="polite"
      accessibilityRole="progressbar"
      {...(className ? { className } : {})}
      style={styles.container}
    >
      <ActivityIndicator color={theme.colors.primary} size="large" />
      <Typography color="textSecondary">{label}</Typography>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
    justifyContent: 'center',
    padding: 32,
  },
})
