import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import {
  Infinity as InfinityIcon,
  Minus,
  Play,
  Plus,
  ShieldCheck,
  TimerReset,
} from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout'
import {
  Button,
  Card,
  IconButton,
  ProgressRing,
  Select,
  SegmentedControl,
  Typography,
} from '@/components/ui'
import { appBlockerService } from '@/features/app-blocker/services/app-blocker'
import { useFocusStatistics } from '@/features/statistics/hooks/use-focus-statistics'
import { useFocusSessionStore } from '@/stores/focus-session-store'
import { useTheme } from '@/theme'

import type { FocusMode } from '@/core/timer'

const MINUTE_MS = 60_000

const formatTimer = (milliseconds: number): string => {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1_000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function FocusScreen() {
  const { t } = useTranslation(['focus', 'common', 'settings'])
  const { theme } = useTheme()
  const [mode, setMode] = useState<FocusMode>('pomodoro')
  const [durationMinutes, setDurationMinutes] = useState(25)
  const [freeTarget, setFreeTarget] = useState<'none' | 'target'>('none')
  const [isStarting, setIsStarting] = useState(false)
  const activeSession = useFocusSessionStore((state) => state.session)
  const startSession = useFocusSessionStore((state) => state.startSession)
  const statisticsQuery = useFocusStatistics()
  const modes = useMemo(
    () => [
      {
        value: 'pomodoro' as const,
        label: t('mode.pomodoro'),
        description: t('mode.pomodoroDescription'),
        icon: <TimerReset color={theme.colors.primary} size={23} />,
      },
      {
        value: 'free' as const,
        label: t('mode.free'),
        description: t('mode.freeDescription'),
        icon: <InfinityIcon color={theme.colors.primary} size={23} />,
      },
      {
        value: 'deep-focus' as const,
        label: t('mode.deep'),
        description: t('mode.deepDescription'),
        icon: <ShieldCheck color={theme.colors.primary} size={23} />,
      },
    ],
    [t, theme.colors.primary],
  )
  const dailyMinutes = Math.round(
    (statisticsQuery.data?.statistics.dailyFocusDurationMs ?? 0) / MINUTE_MS,
  )
  const shownDuration =
    mode === 'free' && freeTarget === 'none' ? 0 : durationMinutes * MINUTE_MS
  const [titleBeforeBrand, titleAfterBrand = ''] = t('title').split('Fookus')

  const selectMode = (nextMode: FocusMode) => {
    setMode(nextMode)
    setDurationMinutes(nextMode === 'deep-focus' ? 50 : 25)
  }

  const begin = async () => {
    setIsStarting(true)
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      await startSession(
        mode,
        mode === 'free' && freeTarget === 'none'
          ? undefined
          : durationMinutes * MINUTE_MS,
      )
      router.push('/session/active')
    } finally {
      setIsStarting(false)
    }
  }

  const prepareDeepFocus = async (): Promise<boolean> => {
    const support = await appBlockerService.checkSupport()

    // Android is intentionally monitoring-only, while Expo Go cannot present
    // the native iOS picker. Neither should prevent the timer from starting.
    if (support.status !== 'supported') return true

    let permission = await appBlockerService.getPermission()
    if (permission === 'not-determined') {
      permission = await appBlockerService.requestPermission()
    }

    if (permission !== 'granted') {
      Alert.alert(
        t('deepFocus.permissionTitle'),
        t('deepFocus.permissionRequired'),
      )
      return false
    }

    if (await appBlockerService.hasSelection()) return true

    const saved = await appBlockerService.selectApplications(
      t('appBlocking.selectionTitle', { ns: 'settings' }),
      t('actions.done', { ns: 'common' }),
    )

    if (!saved) {
      Alert.alert(
        t('deepFocus.selectionTitle'),
        t('deepFocus.selectionRequired'),
      )
    }

    return saved
  }

  const confirmDeepFocus = () => {
    Alert.alert(t('deepFocus.noticeTitle'), t('deepFocus.notice'), [
      { text: t('actions.cancel', { ns: 'common' }), style: 'cancel' },
      {
        text: t('actions.continue', { ns: 'common' }),
        onPress: () => void begin(),
      },
    ])
  }

  const handleStart = async () => {
    if (activeSession) {
      router.push('/session/active')
      return
    }

    if (mode !== 'deep-focus') {
      void begin()
      return
    }

    setIsStarting(true)
    try {
      if (await prepareDeepFocus()) confirmDeepFocus()
    } catch {
      Alert.alert(t('deepFocus.setupErrorTitle'), t('deepFocus.setupError'))
    } finally {
      setIsStarting(false)
    }
  }

  return (
    <Screen
      scroll
      contentContainerStyle={styles.content}
      edges={['top', 'left', 'right']}
      footer={
        <Button
          fullWidth
          loading={isStarting}
          label={
            activeSession
              ? t('actions.resume', { ns: 'common' })
              : t('actions.start', { ns: 'common' })
          }
          leadingIcon={
            <Play
              color={theme.colors.textOnPrimary}
              fill={theme.colors.textOnPrimary}
              size={22}
            />
          }
          onPress={() => void handleStart()}
          size="hero"
          style={theme.shadows.elevated}
        />
      }
    >
      <View style={styles.intro}>
        <Typography variant="titleLarge">
          {titleBeforeBrand}
          <Typography color="primary" variant="titleLarge">
            Fookus
          </Typography>
          {titleAfterBrand}
        </Typography>
        <Typography color="textSecondary">{t('subtitle')}</Typography>
      </View>

      <Select
        label={t('mode.label')}
        onValueChange={selectMode}
        options={modes}
        value={mode}
      />

      {mode === 'free' ? (
        <SegmentedControl
          accessibilityLabel={t('timer.target')}
          onValueChange={setFreeTarget}
          options={[
            { value: 'none', label: t('timer.noTarget') },
            { value: 'target', label: t('timer.target') },
          ]}
          value={freeTarget}
        />
      ) : null}

      <View style={styles.timerArea}>
        <ProgressRing
          accessibilityLabel={t('timer.remaining')}
          progress={0}
          size={270}
        >
          <Typography color="textSecondary" variant="label">
            {mode === 'free' ? t('timer.elapsed') : t('phase.focus')}
          </Typography>
          <Typography tabularNumbers variant="timer">
            {formatTimer(shownDuration)}
          </Typography>
        </ProgressRing>
      </View>

      {mode !== 'free' || freeTarget === 'target' ? (
        <View style={styles.durationRow}>
          <IconButton
            accessibilityLabel={t('timer.decreaseDuration')}
            disabled={durationMinutes <= 5}
            icon={<Minus color={theme.colors.textPrimary} size={22} />}
            onPress={() =>
              setDurationMinutes((value) => Math.max(5, value - 5))
            }
          />
          <Typography color="textSecondary" variant="label">
            {t('units.minute', { ns: 'common', count: durationMinutes })}
          </Typography>
          <IconButton
            accessibilityLabel={t('timer.increaseDuration')}
            disabled={durationMinutes >= 180}
            icon={<Plus color={theme.colors.textPrimary} size={22} />}
            onPress={() =>
              setDurationMinutes((value) => Math.min(180, value + 5))
            }
          />
        </View>
      ) : null}

      <View style={styles.cards}>
        <Card style={styles.progressCard}>
          <Typography color="textSecondary" variant="caption">
            {t('progress.daily')}
          </Typography>
          <Typography variant="heading">
            {t('progress.dailyValue', { completed: dailyMinutes, goal: 60 })}
          </Typography>
          <View
            style={[styles.track, { backgroundColor: theme.colors.border }]}
          >
            <View
              style={[
                styles.fill,
                {
                  backgroundColor: theme.colors.primary,
                  width: `${Math.min(100, (dailyMinutes / 60) * 100)}%`,
                },
              ]}
            />
          </View>
        </Card>
        <Card style={styles.cycleCard}>
          <Typography color="textSecondary" variant="caption">
            {t('progress.cycles')}
          </Typography>
          <Typography variant="heading">
            {t('progress.cyclesValue', {
              completed: activeSession?.completedFocusCycles ?? 0,
              total: 4,
            })}
          </Typography>
        </Card>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  cards: { flexDirection: 'row', gap: 12 },
  content: { gap: 22, paddingBottom: 32, paddingTop: 12 },
  cycleCard: { flex: 0.8, gap: 8 },
  durationRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  fill: { borderRadius: 999, height: 6 },
  intro: { gap: 5 },
  progressCard: { flex: 1.2, gap: 8 },
  timerArea: { alignItems: 'center', paddingVertical: 4 },
  track: { borderRadius: 999, height: 6, overflow: 'hidden' },
})
