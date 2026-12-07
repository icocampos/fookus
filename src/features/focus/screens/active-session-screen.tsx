import { useKeepAwake } from 'expo-keep-awake'
import { router } from 'expo-router'
import { Pause, Play, RotateCcw, Square } from 'lucide-react-native'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout'
import { Button, ProgressRing, Typography } from '@/components/ui'
import { useFocusSessionStore } from '@/stores/focus-session-store'
import { usePreferencesStore } from '@/stores/preferences-store'
import { useTheme } from '@/theme'

const formatTimer = (milliseconds: number): string => {
  const seconds = Math.max(0, Math.floor(milliseconds / 1_000))
  const hours = Math.floor(seconds / 3_600)
  const minutes = Math.floor((seconds % 3_600) / 60)
  const remainder = seconds % 60
  const compact = `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`

  return hours > 0 ? `${String(hours).padStart(2, '0')}:${compact}` : compact
}

const KeepAwake = () => {
  useKeepAwake('fookus-active-session')
  return null
}

export function ActiveSessionScreen() {
  const { t } = useTranslation(['focus', 'common'])
  const { theme } = useTheme()
  const session = useFocusSessionStore((state) => state.session)
  const snapshot = useFocusSessionStore((state) => state.snapshot)
  const completed = useFocusSessionStore((state) => state.completedSession)
  const pause = useFocusSessionStore((state) => state.pause)
  const resume = useFocusSessionStore((state) => state.resume)
  const reset = useFocusSessionStore((state) => state.reset)
  const finish = useFocusSessionStore((state) => state.finish)
  const emergencyExit = useFocusSessionStore((state) => state.emergencyExit)
  const skipBreak = useFocusSessionStore((state) => state.skipBreak)
  const keepAwakeEnabled = usePreferencesStore(
    (state) => state.keepAwakeEnabled,
  )

  useEffect(() => {
    if (completed) {
      router.replace('/session/completed')
    } else if (!session) {
      router.replace('/(tabs)')
    }
  }, [completed, session])

  if (!session || !snapshot) return null

  const isFree = session.mode === 'free'
  const shownMs = isFree ? snapshot.focusElapsedMs : (snapshot.remainingMs ?? 0)
  const phaseKey =
    session.phase === 'short-break'
      ? 'phase.shortBreak'
      : session.phase === 'long-break'
        ? 'phase.longBreak'
        : 'phase.focus'
  const isBreak = session.phase !== 'focus'
  const phaseColor = isBreak ? theme.colors.break : theme.colors.primary
  const phaseSubtle = isBreak
    ? theme.colors.breakSubtle
    : theme.colors.primarySubtle

  const confirmFinish = () =>
    Alert.alert(t('active.endTitle'), t('active.endMessage'), [
      { text: t('actions.cancel', { ns: 'common' }), style: 'cancel' },
      {
        text: t('actions.finish', { ns: 'common' }),
        onPress: () => void finish(),
      },
    ])

  const confirmReset = () =>
    Alert.alert(t('active.resetTitle'), t('active.resetMessage'), [
      { text: t('actions.cancel', { ns: 'common' }), style: 'cancel' },
      {
        text: t('actions.reset', { ns: 'common' }),
        style: 'destructive',
        onPress: () => void reset(),
      },
    ])

  const confirmEmergency = () =>
    Alert.alert(t('deepFocus.exitTitle'), t('deepFocus.exitMessage'), [
      { text: t('actions.cancel', { ns: 'common' }), style: 'cancel' },
      {
        text: t('deepFocus.emergencyExit'),
        style: 'destructive',
        onPress: () => void emergencyExit(),
      },
    ])

  return (
    <Screen contentContainerStyle={styles.content}>
      {keepAwakeEnabled ? <KeepAwake /> : null}
      <View style={styles.header}>
        <View
          style={[
            styles.phaseBadge,
            { backgroundColor: phaseSubtle, borderRadius: theme.radii.full },
          ]}
        >
          <View style={[styles.phaseDot, { backgroundColor: phaseColor }]} />
          <Typography color="textPrimary" variant="label">
            {t(phaseKey)}
          </Typography>
        </View>
        <Typography align="center" variant="heading">
          {session.phase === 'focus'
            ? t('active.focusMessage')
            : t('active.breakMessage')}
        </Typography>
      </View>

      <View style={styles.timer}>
        <ProgressRing
          accessibilityLabel={
            isFree ? t('timer.elapsed') : t('timer.remaining')
          }
          progress={snapshot.progress ?? 0}
          size={300}
          color={phaseColor}
          trackColor={phaseSubtle}
        >
          <Typography tabularNumbers variant="timer">
            {formatTimer(shownMs)}
          </Typography>
          <Typography color="textSecondary" variant="caption">
            {session.mode === 'pomodoro'
              ? t('mode.pomodoro')
              : session.mode === 'free'
                ? t('mode.free')
                : t('mode.deep')}
          </Typography>
        </ProgressRing>
      </View>

      <View style={styles.primaryActions}>
        {session.status === 'paused' ? (
          <Button
            fullWidth
            label={t('actions.resume', { ns: 'common' })}
            leadingIcon={<Play color={theme.colors.textOnPrimary} size={20} />}
            onPress={() => void resume()}
            size="large"
          />
        ) : session.mode !== 'deep-focus' ? (
          <Button
            fullWidth
            label={t('actions.pause', { ns: 'common' })}
            leadingIcon={<Pause color={theme.colors.textOnPrimary} size={20} />}
            onPress={() => void pause()}
            size="large"
          />
        ) : null}
        {session.status === 'idle' ? (
          <Button
            fullWidth
            label={t('actions.start', { ns: 'common' })}
            onPress={() => void useFocusSessionStore.getState().startCurrent()}
            size="large"
          />
        ) : null}
      </View>

      <View style={styles.secondaryActions}>
        {session.phase !== 'focus' ? (
          <Button
            label={t('active.skipBreak')}
            onPress={() => void skipBreak()}
            variant="secondary"
          />
        ) : null}
        {session.mode !== 'deep-focus' ? (
          <Button
            label={t('actions.reset', { ns: 'common' })}
            leadingIcon={
              <RotateCcw color={theme.colors.textPrimary} size={18} />
            }
            onPress={confirmReset}
            variant="secondary"
          />
        ) : null}
        <Button
          label={
            session.mode === 'deep-focus'
              ? t('deepFocus.emergencyExit')
              : t('actions.finish', { ns: 'common' })
          }
          leadingIcon={
            <Square
              color={
                session.mode === 'deep-focus'
                  ? theme.colors.textOnPrimary
                  : theme.colors.error
              }
              size={17}
            />
          }
          onPress={
            session.mode === 'deep-focus' ? confirmEmergency : confirmFinish
          }
          variant={session.mode === 'deep-focus' ? 'danger' : 'ghost'}
        />
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    gap: 24,
    justifyContent: 'space-between',
    paddingBottom: 24,
    paddingTop: 24,
  },
  header: { alignItems: 'center', gap: 10 },
  phaseBadge: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  phaseDot: { borderRadius: 999, height: 8, width: 8 },
  primaryActions: { alignSelf: 'stretch' },
  secondaryActions: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  timer: { alignItems: 'center', flex: 1, justifyContent: 'center' },
})
