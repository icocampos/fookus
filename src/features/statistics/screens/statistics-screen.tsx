import { CalendarDays, Flame, Timer, TrendingUp } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import {
  EmptyState,
  ErrorState,
  LoadingState,
  StatCard,
} from '@/components/feedback'
import { Screen } from '@/components/layout'
import { Card, Typography } from '@/components/ui'
import { useFocusStatistics } from '@/features/statistics/hooks/use-focus-statistics'
import { useTheme } from '@/theme'

const minutes = (value: number) => Math.round(value / 60_000)

export function StatisticsScreen() {
  const { t } = useTranslation(['statistics', 'common', 'errors'])
  const { theme } = useTheme()
  const query = useFocusStatistics()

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

  const stats = query.data?.statistics
  const activity = query.data?.activity ?? []
  const maxActivity = Math.max(
    ...activity.map((item) => item.focusDurationMs),
    1,
  )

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
      <View style={styles.grid}>
        <StatCard
          icon={<Timer color={theme.colors.primary} size={20} />}
          label={t('period.today')}
          value={t('minutesValue', {
            minutes: minutes(stats?.dailyFocusDurationMs ?? 0),
          })}
        />
        <StatCard
          icon={<TrendingUp color={theme.colors.secondary} size={20} />}
          label={t('period.week')}
          value={t('minutesValue', {
            minutes: minutes(stats?.weeklyFocusDurationMs ?? 0),
          })}
        />
        <StatCard
          icon={<Flame color={theme.colors.warning} size={20} />}
          label={t('metrics.currentStreak')}
          value={t('days', { count: stats?.currentStreakDays ?? 0 })}
        />
        <StatCard
          icon={<CalendarDays color={theme.colors.textSecondary} size={20} />}
          label={t('metrics.completedSessions')}
          value={String(stats?.completedSessions ?? 0)}
        />
      </View>
      {(stats?.completedSessions ?? 0) === 0 ? (
        <EmptyState description={t('emptyMessage')} title={t('emptyTitle')} />
      ) : (
        <>
          <Card style={styles.chartCard}>
            <Typography variant="heading">{t('weeklyActivity')}</Typography>
            <View style={styles.chart}>
              {activity.slice(-7).map((item) => (
                <View
                  key={item.localDate}
                  accessibilityLabel={t('minutesValue', {
                    minutes: minutes(item.focusDurationMs),
                  })}
                  style={styles.barColumn}
                >
                  <View
                    style={[
                      styles.bar,
                      {
                        backgroundColor: theme.colors.primary,
                        height: Math.max(
                          6,
                          (item.focusDurationMs / maxActivity) * 120,
                        ),
                      },
                    ]}
                  />
                  <Typography color="textMuted" variant="caption">
                    {item.localDate.slice(8)}
                  </Typography>
                </View>
              ))}
            </View>
          </Card>
          <Card style={styles.heatmapCard}>
            <Typography variant="heading">{t('calendarHeatmap')}</Typography>
            <View style={styles.heatmap}>
              {activity.slice(-28).map((item) => (
                <View
                  key={item.localDate}
                  style={[
                    styles.cell,
                    {
                      backgroundColor:
                        item.focusDurationMs > 0
                          ? theme.colors.primary
                          : theme.colors.border,
                      opacity:
                        item.focusDurationMs > 0
                          ? Math.min(
                              1,
                              0.35 + item.focusDurationMs / maxActivity,
                            )
                          : 1,
                    },
                  ]}
                />
              ))}
            </View>
          </Card>
        </>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  bar: { borderRadius: 6, minHeight: 6, width: 22 },
  barColumn: {
    alignItems: 'center',
    flex: 1,
    gap: 6,
    justifyContent: 'flex-end',
  },
  cell: { borderRadius: 5, height: 26, width: 26 },
  chart: { alignItems: 'flex-end', flexDirection: 'row', gap: 8, height: 150 },
  chartCard: { gap: 20 },
  content: { gap: 22, paddingBottom: 32, paddingTop: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  header: { gap: 5 },
  heatmap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  heatmapCard: { gap: 16 },
})
