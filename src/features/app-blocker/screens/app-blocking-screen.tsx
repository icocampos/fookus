import { router } from 'expo-router'
import {
  ArrowLeft,
  RefreshCw,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react-native'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, View } from 'react-native'

import { Screen } from '@/components/layout'
import { Button, Card, IconButton, Typography } from '@/components/ui'
import {
  appBlockerService,
  type AppBlockerPermission,
  type AppBlockerSupport,
} from '@/features/app-blocker/services/app-blocker'
import { useTheme } from '@/theme'

interface BlockerState {
  readonly support: AppBlockerSupport
  readonly permission: AppBlockerPermission
  readonly active: boolean
  readonly hasSelection: boolean
}

export function AppBlockingScreen() {
  const { t } = useTranslation(['settings', 'common'])
  const { theme } = useTheme()
  const [state, setState] = useState<BlockerState | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(false)

    try {
      const [support, permission, active, hasSelection] = await Promise.all([
        appBlockerService.checkSupport(),
        appBlockerService.getPermission(),
        appBlockerService.isRestrictionActive(),
        appBlockerService.hasSelection(),
      ])
      setState({ support, permission, active, hasSelection })
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let mounted = true

    void Promise.all([
      appBlockerService.checkSupport(),
      appBlockerService.getPermission(),
      appBlockerService.isRestrictionActive(),
      appBlockerService.hasSelection(),
    ])
      .then(([support, permission, active, hasSelection]) => {
        if (mounted) setState({ support, permission, active, hasSelection })
      })
      .catch(() => {
        if (mounted) setError(true)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  const requestPermission = async () => {
    setLoading(true)
    setError(false)
    try {
      await appBlockerService.requestPermission()
      await refresh()
    } catch {
      setError(true)
      setLoading(false)
    }
  }

  const openSettings = async () => {
    setError(false)
    try {
      await appBlockerService.openPermissionSettings()
    } catch {
      setError(true)
    }
  }

  const stopRestrictions = async () => {
    setLoading(true)
    setError(false)
    try {
      await appBlockerService.stopRestrictions()
      await refresh()
    } catch {
      setError(true)
      setLoading(false)
    }
  }

  const selectApplications = async () => {
    setLoading(true)
    setError(false)
    try {
      await appBlockerService.selectApplications(
        t('appBlocking.selectionTitle'),
        t('actions.done', { ns: 'common' }),
      )
      await refresh()
    } catch {
      setError(true)
      setLoading(false)
    }
  }

  const capabilityMessage = getCapabilityMessage(state?.support, t)
  const permissionMessage = getPermissionMessage(state?.permission, t)
  const canRequestPermission =
    state?.permission === 'not-determined' &&
    state.support.status !== 'unsupported'
  const canOpenSettings =
    state?.support.status !== 'unsupported' &&
    (state?.permission === 'denied' ||
      state?.permission === 'restricted' ||
      (state?.support.status === 'limited' &&
        state.support.reason === 'monitor-only'))

  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <IconButton
          accessibilityLabel={t('actions.back', { ns: 'common' })}
          icon={<ArrowLeft color={theme.colors.textPrimary} size={22} />}
          onPress={() => router.back()}
        />
        <Typography style={styles.headerTitle} variant="title">
          {t('appBlocking.title')}
        </Typography>
        <View style={styles.headerSpacer} />
      </View>

      <Typography color="textSecondary">
        {t('appBlocking.description')}
      </Typography>

      <Card elevation="subtle" style={styles.statusCard}>
        <View
          style={[
            styles.statusIcon,
            {
              backgroundColor: state?.active
                ? theme.colors.blockerSubtle
                : theme.colors.surfaceSubtle,
              borderRadius: theme.radii.full,
            },
          ]}
        >
          {state?.active ? (
            <ShieldCheck color={theme.colors.blocker} size={28} />
          ) : (
            <ShieldOff color={theme.colors.textSecondary} size={28} />
          )}
        </View>
        <View style={styles.statusCopy}>
          <Typography variant="heading">
            {state?.active
              ? t('appBlocking.active')
              : t('appBlocking.inactive')}
          </Typography>
          <Typography color="textSecondary">{capabilityMessage}</Typography>
        </View>
      </Card>

      <Card style={styles.detailsCard}>
        <View style={styles.detailRow}>
          <Typography color="textSecondary" variant="label">
            {t('appBlocking.statusTitle')}
          </Typography>
          <Typography align="right" style={styles.detailValue} variant="label">
            {capabilityMessage}
          </Typography>
        </View>
        <View
          style={[styles.divider, { backgroundColor: theme.colors.border }]}
        />
        <View style={styles.detailRow}>
          <Typography color="textSecondary" variant="label">
            {t('appBlocking.permissionTitle')}
          </Typography>
          <Typography align="right" style={styles.detailValue} variant="label">
            {permissionMessage}
          </Typography>
        </View>
      </Card>

      {error ? (
        <Typography color="error">{t('appBlocking.error')}</Typography>
      ) : null}

      <View style={styles.actions}>
        {canRequestPermission ? (
          <Button
            fullWidth
            label={t('appBlocking.requestPermission')}
            loading={loading}
            onPress={() => void requestPermission()}
          />
        ) : null}
        {canOpenSettings ? (
          <Button
            fullWidth
            label={t('appBlocking.openSystemSettings')}
            onPress={() => void openSettings()}
            variant="secondary"
          />
        ) : null}
        {state?.support.status === 'supported' &&
        state.permission === 'granted' ? (
          <Button
            fullWidth
            label={t(
              state.hasSelection
                ? 'appBlocking.changeSelection'
                : 'appBlocking.selectApplications',
            )}
            loading={loading}
            onPress={() => void selectApplications()}
            variant="secondary"
          />
        ) : null}
        {state?.active ? (
          <Button
            fullWidth
            label={t('appBlocking.stopRestrictions')}
            loading={loading}
            onPress={() => void stopRestrictions()}
            variant="danger"
          />
        ) : null}
        <Button
          fullWidth
          label={t('appBlocking.refreshStatus')}
          leadingIcon={<RefreshCw color={theme.colors.textPrimary} size={19} />}
          loading={loading}
          onPress={() => void refresh()}
          variant="secondary"
        />
      </View>

      <Card style={styles.noticeCard}>
        <Typography variant="heading">
          {t('appBlocking.selectionTitle')}
        </Typography>
        <Typography color="textSecondary">
          {state?.hasSelection
            ? t('appBlocking.selectionReady')
            : t('appBlocking.selectionRequired')}
        </Typography>
        <Typography color="textMuted" variant="caption">
          {t('appBlocking.privacyNote')}
        </Typography>
      </Card>
    </Screen>
  )
}

type Translate = ReturnType<typeof useTranslation>['t']

function getCapabilityMessage(
  support: AppBlockerSupport | undefined,
  t: Translate,
): string {
  if (!support) return t('appBlocking.checking')
  if (support.status === 'supported') return t('appBlocking.supported')
  if (support.reason === 'authorization-only') {
    return t('appBlocking.authorizationOnly')
  }
  if (support.reason === 'monitor-only') return t('appBlocking.monitorOnly')
  if (support.reason === 'development-build-required') {
    return t('appBlocking.developmentBuildRequired')
  }
  return t('appBlocking.unavailable')
}

function getPermissionMessage(
  permission: AppBlockerPermission | undefined,
  t: Translate,
): string {
  if (!permission) return t('appBlocking.checking')
  if (permission === 'not-determined') {
    return t('appBlocking.permission.notDetermined')
  }
  if (permission === 'granted') return t('appBlocking.permission.granted')
  if (permission === 'denied') return t('appBlocking.permission.denied')
  if (permission === 'restricted') {
    return t('appBlocking.permission.restricted')
  }
  return t('appBlocking.permission.unsupported')
}

const styles = StyleSheet.create({
  actions: { gap: 10 },
  content: { gap: 20, paddingBottom: 32, paddingTop: 8 },
  detailRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailValue: { flex: 1, marginLeft: 20 },
  detailsCard: { gap: 14 },
  divider: { height: StyleSheet.hairlineWidth },
  header: { alignItems: 'center', flexDirection: 'row' },
  headerSpacer: { width: 48 },
  headerTitle: { flex: 1, textAlign: 'center' },
  noticeCard: { gap: 8 },
  statusCard: { alignItems: 'center', flexDirection: 'row', gap: 16 },
  statusCopy: { flex: 1, gap: 4 },
  statusIcon: {
    alignItems: 'center',
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
})
