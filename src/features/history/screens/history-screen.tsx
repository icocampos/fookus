import { Clock3, Trash2 } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, StyleSheet, View } from 'react-native'

import {
  EmptyState,
  ErrorState,
  LoadingState,
  SessionCard,
} from '@/components/feedback'
import { Screen } from '@/components/layout'
import { IconButton, Select, Typography } from '@/components/ui'
import {
  useDeleteSession,
  useSessionHistory,
} from '@/features/history/hooks/use-session-history'
import {
  formatCalendarDay,
  formatTime,
  mapLocaleToSupportedLanguage,
} from '@/i18n'
import { useTheme } from '@/theme'

type StatusFilter = 'all' | 'completed' | 'cancelled'

export function HistoryScreen() {
  const { t, i18n } = useTranslation(['history', 'focus', 'common', 'errors'])
  const { theme } = useTheme()
  const query = useSessionHistory()
  const deleteSession = useDeleteSession()
  const [filter, setFilter] = useState<StatusFilter>('all')
  const language = mapLocaleToSupportedLanguage(i18n.resolvedLanguage)
  const sessions = useMemo(
    () =>
      (query.data ?? []).filter(
        (item) => filter === 'all' || item.status === filter,
      ),
    [filter, query.data],
  )
  const sessionGroups = useMemo(() => {
    const groups: { key: string; label: string; items: typeof sessions }[] = []

    for (const session of sessions) {
      const key = new Date(session.startedAt).toDateString()
      const current = groups.at(-1)

      if (current?.key === key) {
        current.items.push(session)
      } else {
        groups.push({
          key,
          label: formatCalendarDay(session.startedAt, language),
          items: [session],
        })
      }
    }

    return groups
  }, [language, sessions])

  if (query.isLoading)
    return (
      <Screen>
        <LoadingState label={t('states.loading', { ns: 'common' })} />
      </Screen>
    )
  if (query.isError)
    return (
      <Screen>
        <ErrorState
          message={t('database', { ns: 'errors' })}
          onRetry={() => void query.refetch()}
          retryLabel={t('actions.retry', { ns: 'common' })}
          title={t('generic', { ns: 'errors' })}
        />
      </Screen>
    )

  const confirmDelete = (id: string) =>
    Alert.alert(t('deleteTitle'), t('deleteMessage'), [
      { text: t('actions.cancel', { ns: 'common' }), style: 'cancel' },
      {
        text: t('actions.delete', { ns: 'common' }),
        style: 'destructive',
        onPress: () => deleteSession.mutate(id),
      },
    ])

  return (
    <Screen
      scroll
      edges={['top', 'left', 'right']}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Typography variant="titleLarge">{t('title')}</Typography>
        <Typography color="textSecondary">{t('subtitle')}</Typography>
      </View>
      <Select
        label={t('filters.title')}
        onValueChange={setFilter}
        options={[
          { value: 'all', label: t('filters.all') },
          { value: 'completed', label: t('filters.completed') },
          { value: 'cancelled', label: t('filters.cancelled') },
        ]}
        value={filter}
      />
      {sessions.length === 0 ? (
        <EmptyState description={t('emptyMessage')} title={t('emptyTitle')} />
      ) : (
        <View style={styles.groups}>
          {sessionGroups.map((group) => (
            <View key={group.key} style={styles.group}>
              <Typography color="textSecondary" variant="label">
                {group.label}
              </Typography>
              <View style={styles.sessions}>
                {group.items.map((item) => {
                  const title =
                    item.mode === 'pomodoro'
                      ? t('mode.pomodoro', { ns: 'focus' })
                      : item.mode === 'free'
                        ? t('mode.free', { ns: 'focus' })
                        : t('mode.deep', { ns: 'focus' })
                  const duration = t('session.duration', {
                    minutes: Math.round(item.focusDurationMs / 60_000),
                  })

                  return (
                    <SessionCard
                      key={item.id}
                      accessibilityLabel={`${title}, ${duration}`}
                      durationLabel={duration}
                      icon={<Clock3 color={theme.colors.primary} size={20} />}
                      metadataLabel={t('session.startedAt', {
                        time: formatTime(item.startedAt, language),
                      })}
                      statusLabel={t(`session.status.${item.status}`)}
                      title={title}
                      trailingAccessory={
                        <IconButton
                          accessibilityLabel={t('actions.delete', {
                            ns: 'common',
                          })}
                          icon={<Trash2 color={theme.colors.error} size={18} />}
                          onPress={() => confirmDelete(item.id)}
                          style={styles.deleteButton}
                        />
                      }
                    />
                  )
                })}
              </View>
            </View>
          ))}
        </View>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { gap: 20, paddingBottom: 32, paddingTop: 18 },
  deleteButton: { height: 38, width: 38 },
  group: { gap: 10 },
  groups: { gap: 24 },
  header: { gap: 5 },
  sessions: { gap: 12 },
})
