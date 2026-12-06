import { router } from 'expo-router'
import { CheckCircle2 } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout'
import { Button, Card, Typography } from '@/components/ui'
import { useFocusSessionStore } from '@/stores/focus-session-store'
import { useTheme } from '@/theme'

export function CompletedSessionScreen() {
  const { t } = useTranslation(['focus', 'common'])
  const { theme } = useTheme()
  const completed = useFocusSessionStore((state) => state.completedSession)
  const dismiss = useFocusSessionStore((state) => state.dismissCompletedSession)
  const minutes = Math.max(
    0,
    Math.round((completed?.focusDurationMs ?? 0) / 60_000),
  )

  const close = () => {
    dismiss()
    router.replace('/(tabs)')
  }

  return (
    <Screen contentContainerStyle={styles.content}>
      <View
        style={[styles.icon, { backgroundColor: theme.colors.primarySubtle }]}
      >
        <CheckCircle2 color={theme.colors.primary} size={54} />
      </View>
      <View style={styles.copy}>
        <Typography align="center" variant="titleLarge">
          {t('completion.title')}
        </Typography>
        <Typography align="center" color="textSecondary">
          {t('completion.message', { minutes })}
        </Typography>
      </View>
      <Card style={styles.summary}>
        <Typography color="textSecondary" variant="caption">
          {t('completion.focusTime')}
        </Typography>
        <Typography tabularNumbers variant="display">
          {minutes}
        </Typography>
        <Typography color="textSecondary">
          {t('units.minute', { ns: 'common', count: minutes })}
        </Typography>
      </Card>
      <Button
        fullWidth
        label={t('completion.startAnother')}
        onPress={close}
        size="large"
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    gap: 28,
    justifyContent: 'center',
    paddingVertical: 36,
  },
  copy: { gap: 8 },
  icon: {
    alignItems: 'center',
    borderRadius: 999,
    height: 96,
    justifyContent: 'center',
    width: 96,
  },
  summary: { alignItems: 'center', alignSelf: 'stretch', gap: 4, padding: 24 },
})
