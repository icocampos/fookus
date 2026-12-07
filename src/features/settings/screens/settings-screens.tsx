import { router } from 'expo-router'
import {
  ArrowLeft,
  Bell,
  Languages,
  MoonStar,
  ShieldCheck,
  Timer,
} from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { StyleSheet, Switch, View } from 'react-native'

import { Screen } from '@/components/layout'
import {
  Button,
  Card,
  IconButton,
  SegmentedControl,
  Typography,
} from '@/components/ui'
import { localNotificationService } from '@/core/notifications/local-notification-service'
import {
  usePreferencesStore,
  type ThemePreference,
} from '@/stores/preferences-store'
import { useTheme } from '@/theme'

import type { LanguagePreference } from '@/i18n'

const Header = ({ title }: { readonly title: string }) => {
  const { t } = useTranslation('common')
  const { theme } = useTheme()
  return (
    <View style={styles.header}>
      <IconButton
        accessibilityLabel={t('actions.back')}
        icon={<ArrowLeft color={theme.colors.textPrimary} size={22} />}
        onPress={() => router.back()}
      />
      <Typography style={styles.headerTitle} variant="title">
        {title}
      </Typography>
      <View style={styles.headerSpacer} />
    </View>
  )
}

export function SettingsScreen() {
  const { t } = useTranslation(['settings', 'navigation'])
  const { theme } = useTheme()
  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <Header title={t('title')} />
      <Card style={styles.stack}>
        <Button
          fullWidth
          label={t('appBlocking.title')}
          leadingIcon={
            <ShieldCheck color={theme.colors.textPrimary} size={19} />
          }
          onPress={() => router.push('/settings/app-blocking')}
          variant="secondary"
        />
        <Button
          fullWidth
          label={t('language.title')}
          leadingIcon={<Languages color={theme.colors.textPrimary} size={19} />}
          onPress={() => router.push('/settings/language')}
          variant="secondary"
        />
        <Button
          fullWidth
          label={t('appearance.title')}
          leadingIcon={<MoonStar color={theme.colors.textPrimary} size={19} />}
          onPress={() => router.push('/settings/appearance')}
          variant="secondary"
        />
        <Button
          fullWidth
          label={t('notifications.title')}
          leadingIcon={<Bell color={theme.colors.textPrimary} size={19} />}
          onPress={() => router.push('/settings/notifications')}
          variant="secondary"
        />
        <Button
          fullWidth
          label={t('focus.title')}
          leadingIcon={<Timer color={theme.colors.textPrimary} size={19} />}
          onPress={() => router.push('/settings/focus')}
          variant="secondary"
        />
      </Card>
    </Screen>
  )
}

export function LanguageSettingsScreen() {
  const { t } = useTranslation('settings')
  const preference = usePreferencesStore((state) => state.languagePreference)
  const setPreference = usePreferencesStore(
    (state) => state.setLanguagePreference,
  )
  const options: readonly { value: LanguagePreference; label: string }[] = [
    { value: 'system', label: t('language.system') },
    { value: 'en', label: t('language.english') },
    { value: 'es', label: t('language.spanish') },
    { value: 'pt-BR', label: t('language.portugueseBrazil') },
    { value: 'it', label: t('language.italian') },
    { value: 'de', label: t('language.german') },
  ]
  return (
    <Screen scroll contentContainerStyle={styles.content}>
      <Header title={t('language.title')} />
      <Typography color="textSecondary">{t('language.description')}</Typography>
      <View style={styles.stack}>
        {options.map((option) => (
          <Button
            key={option.value}
            fullWidth
            label={option.label}
            onPress={() => setPreference(option.value)}
            variant={preference === option.value ? 'primary' : 'secondary'}
          />
        ))}
      </View>
    </Screen>
  )
}

export function AppearanceSettingsScreen() {
  const { t } = useTranslation('settings')
  const preference = usePreferencesStore((state) => state.themePreference)
  const setPreference = usePreferencesStore((state) => state.setThemePreference)
  return (
    <Screen contentContainerStyle={styles.content}>
      <Header title={t('appearance.title')} />
      <Typography color="textSecondary">
        {t('appearance.description')}
      </Typography>
      <SegmentedControl<ThemePreference>
        accessibilityLabel={t('appearance.title')}
        onValueChange={setPreference}
        options={[
          { value: 'system', label: t('appearance.system') },
          { value: 'light', label: t('appearance.light') },
          { value: 'dark', label: t('appearance.dark') },
        ]}
        value={preference}
      />
    </Screen>
  )
}

export function NotificationSettingsScreen() {
  const { t } = useTranslation(['settings', 'notifications'])
  const { theme } = useTheme()
  const enabled = usePreferencesStore((state) => state.notificationsEnabled)
  const setEnabled = usePreferencesStore(
    (state) => state.setNotificationsEnabled,
  )
  const change = async (value: boolean) => {
    if (!value) {
      setEnabled(false)
      return
    }
    setEnabled(await localNotificationService.requestPermission())
  }
  return (
    <Screen contentContainerStyle={styles.content}>
      <Header title={t('notifications.title')} />
      <Card style={styles.settingRow}>
        <View style={styles.settingCopy}>
          <Typography variant="heading">
            {t('notifications.sessionUpdates')}
          </Typography>
          <Typography color="textSecondary">
            {t('notifications.sessionUpdatesDescription')}
          </Typography>
        </View>
        <Switch
          accessibilityLabel={t('notifications.sessionUpdates')}
          onValueChange={(value) => void change(value)}
          trackColor={{
            false: theme.colors.borderStrong,
            true: theme.colors.primarySubtle,
          }}
          thumbColor={enabled ? theme.colors.primary : theme.colors.textMuted}
          value={enabled}
        />
      </Card>
      {!enabled ? (
        <Typography color="textMuted">
          {t('permissionDenied', { ns: 'notifications' })}
        </Typography>
      ) : null}
    </Screen>
  )
}

export function FocusSettingsScreen() {
  const { t } = useTranslation(['settings', 'focus'])
  const { theme } = useTheme()
  const enabled = usePreferencesStore((state) => state.keepAwakeEnabled)
  const setEnabled = usePreferencesStore((state) => state.setKeepAwakeEnabled)
  return (
    <Screen contentContainerStyle={styles.content}>
      <Header title={t('focus.title')} />
      <Card style={styles.settingRow}>
        <View style={styles.settingCopy}>
          <Typography variant="heading">
            {t('active.keepAwake', { ns: 'focus' })}
          </Typography>
          <Typography color="textSecondary">
            {t('focus.automaticTransitionsDescription')}
          </Typography>
        </View>
        <Switch
          accessibilityLabel={t('active.keepAwake', { ns: 'focus' })}
          onValueChange={setEnabled}
          trackColor={{
            false: theme.colors.borderStrong,
            true: theme.colors.primarySubtle,
          }}
          thumbColor={enabled ? theme.colors.primary : theme.colors.textMuted}
          value={enabled}
        />
      </Card>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { gap: 20, paddingBottom: 32, paddingTop: 8 },
  header: { alignItems: 'center', flexDirection: 'row' },
  headerSpacer: { width: 48 },
  headerTitle: { flex: 1, textAlign: 'center' },
  settingCopy: { flex: 1, gap: 5 },
  settingRow: { alignItems: 'center', flexDirection: 'row', gap: 14 },
  stack: { gap: 10 },
})
