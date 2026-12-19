import { router } from 'expo-router'
import {
  Bell,
  ChevronRight,
  CircleUserRound,
  FileText,
  Languages,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  SunMoon,
  Timer,
  Trash2,
} from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, Pressable, StyleSheet, TextInput, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Typography } from '@/components/ui/typography'
import { deleteAccount } from '@/services/supabase/auth'
import { useAuthStore } from '@/stores/auth-store'
import { useTheme } from '@/theme'

import {
  useRemoteProfile,
  useUpdateRemoteProfile,
} from '../hooks/use-remote-profile'

import type { ReactNode } from 'react'

interface ProfileRowProps {
  readonly icon: ReactNode
  readonly label: string
  readonly onPress?: () => void
  readonly disabled?: boolean
  readonly danger?: boolean
  readonly last?: boolean
}

function ProfileRow({
  icon,
  label,
  onPress,
  disabled = false,
  danger = false,
  last = false,
}: ProfileRowProps) {
  const { theme } = useTheme()

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        !last && {
          borderBottomColor: theme.colors.border,
          borderBottomWidth: StyleSheet.hairlineWidth,
        },
        disabled && styles.disabled,
        pressed &&
          !disabled && {
            backgroundColor: theme.colors.surfaceSubtle,
          },
      ]}
    >
      <View style={styles.rowContent}>
        <View
          style={[
            styles.rowIcon,
            {
              backgroundColor: danger
                ? theme.colors.errorSubtle
                : theme.colors.surfaceSubtle,
              borderRadius: theme.radii.sm,
            },
          ]}
        >
          {icon}
        </View>
        <Typography
          color={danger ? 'error' : 'textPrimary'}
          numberOfLines={2}
          style={styles.rowLabel}
          variant="bodyLarge"
        >
          {label}
        </Typography>
        {!disabled ? (
          <ChevronRight
            accessibilityElementsHidden
            color={theme.colors.textMuted}
            importantForAccessibility="no"
            size={20}
            strokeWidth={1.8}
          />
        ) : null}
      </View>
    </Pressable>
  )
}

export function ProfileScreen() {
  const { t } = useTranslation('profile')
  const { theme } = useTheme()
  const identity = useAuthStore((state) => state.identity)
  const isOfflineIdentity = useAuthStore((state) => state.isOfflineIdentity)
  const signOut = useAuthStore((state) => state.signOut)
  const isConfigured = useAuthStore((state) => state.isConfigured)
  const remoteProfile = useRemoteProfile()
  const updateProfile = useUpdateRemoteProfile()
  const [displayNameDraft, setDisplayNameDraft] = useState<string | null>(null)
  const iconColor = theme.colors.textSecondary
  const displayName =
    displayNameDraft ??
    remoteProfile.data?.displayName ??
    identity?.displayName ??
    ''

  const confirmDelete = () => {
    Alert.alert(t('items.deleteAccount'), t('deleteConfirmation'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('items.deleteAccount'),
        style: 'destructive',
        onPress: () =>
          void deleteAccount()
            .then(() => router.replace('/auth'))
            .catch((error: unknown) =>
              Alert.alert(
                t('errorTitle'),
                error instanceof Error ? error.message : String(error),
              ),
            ),
      },
    ])
  }

  return (
    <Screen
      contentContainerStyle={styles.content}
      edges={['top', 'right', 'left']}
      scroll
      testID="profile-screen"
    >
      <View style={styles.header}>
        <Typography variant="titleLarge">{t('title')}</Typography>
      </View>

      <Card elevation="subtle" style={styles.identityCard}>
        <View
          style={[
            styles.avatar,
            {
              backgroundColor: theme.colors.primarySubtle,
              borderRadius: theme.radii.full,
            },
          ]}
        >
          <CircleUserRound
            accessibilityElementsHidden
            color={theme.colors.primary}
            importantForAccessibility="no"
            size={34}
            strokeWidth={1.7}
          />
        </View>
        <View style={styles.identityCopy}>
          <Typography variant="heading">
            {remoteProfile.data?.displayName ??
              identity?.displayName ??
              identity?.email ??
              t('guestName')}
          </Typography>
          <Typography color="textSecondary" variant="body">
            {identity ? t('accountDescription') : t('guestDescription')}
          </Typography>
        </View>
      </Card>

      {identity ? (
        <Card style={styles.profileEditor}>
          <Typography variant="label">{t('displayName')}</Typography>
          <TextInput
            accessibilityLabel={t('displayName')}
            editable={!isOfflineIdentity && !updateProfile.isPending}
            maxLength={80}
            onChangeText={setDisplayNameDraft}
            placeholder={t('displayNamePlaceholder')}
            placeholderTextColor={theme.colors.textMuted}
            style={[
              styles.input,
              {
                borderColor: theme.colors.borderStrong,
                color: theme.colors.textPrimary,
              },
            ]}
            value={displayName}
          />
          {isOfflineIdentity ? (
            <Typography color="textMuted" variant="caption">
              {t('profileOffline')}
            </Typography>
          ) : null}
          {remoteProfile.error ? (
            <Typography color="error" variant="caption">
              {remoteProfile.error.message}
            </Typography>
          ) : null}
          {updateProfile.error ? (
            <Typography color="error" variant="caption">
              {updateProfile.error.message}
            </Typography>
          ) : null}
          <Button
            disabled={isOfflineIdentity}
            fullWidth
            label={t('saveProfile')}
            loading={updateProfile.isPending}
            onPress={() =>
              updateProfile.mutate(displayName, {
                onSuccess: () => setDisplayNameDraft(null),
              })
            }
            size="compact"
          />
        </Card>
      ) : null}

      <View style={styles.section}>
        <Typography color="textSecondary" variant="label">
          {t('subscription.title')}
        </Typography>
        <Card style={styles.planCard}>
          <View style={styles.planHeading}>
            <View
              style={[
                styles.planIcon,
                {
                  backgroundColor: theme.colors.primarySubtle,
                  borderRadius: theme.radii.md,
                },
              ]}
            >
              <Sparkles
                accessibilityElementsHidden
                color={theme.colors.primary}
                importantForAccessibility="no"
                size={23}
                strokeWidth={1.9}
              />
            </View>
            <View style={styles.planCopy}>
              <Typography variant="heading">
                {t('subscription.free')}
              </Typography>
              <Typography color="textSecondary" variant="body">
                {t('phaseOneNotice')}
              </Typography>
            </View>
          </View>
          <View style={styles.planActions}>
            <Button
              disabled
              fullWidth
              label={t('subscription.manage')}
              size="compact"
              variant="secondary"
            />
            <Button
              disabled
              fullWidth
              label={t('subscription.restore')}
              leadingIcon={
                <RotateCcw color={theme.colors.textMuted} size={18} />
              }
              size="compact"
              variant="ghost"
            />
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <Typography color="textSecondary" variant="label">
          {t('sections.preferences')}
        </Typography>
        <Card padded={false}>
          <ProfileRow
            icon={<Languages color={iconColor} size={21} />}
            label={t('items.language')}
            onPress={() => router.push('/settings/language')}
          />
          <ProfileRow
            icon={<SunMoon color={iconColor} size={21} />}
            label={t('items.appearance')}
            onPress={() => router.push('/settings/appearance')}
          />
          <ProfileRow
            icon={<Bell color={iconColor} size={21} />}
            label={t('items.notifications')}
            onPress={() => router.push('/settings/notifications')}
          />
          <ProfileRow
            icon={<Timer color={iconColor} size={21} />}
            label={t('items.focus')}
            last
            onPress={() => router.push('/settings/focus')}
          />
        </Card>
      </View>

      <View style={styles.section}>
        <Typography color="textSecondary" variant="label">
          {t('sections.account')}
        </Typography>
        <Card padded={false}>
          {identity ? (
            <ProfileRow
              icon={<LogOut color={theme.colors.textMuted} size={21} />}
              label={t('items.signOut')}
              onPress={() => void signOut().then(() => router.replace('/auth'))}
            />
          ) : (
            <ProfileRow
              disabled={!isConfigured}
              icon={<LogOut color={theme.colors.textMuted} size={21} />}
              label={t('items.signIn')}
              onPress={() => router.push('/auth')}
            />
          )}
          <ProfileRow
            danger
            disabled={!identity}
            icon={<Trash2 color={theme.colors.error} size={21} />}
            label={t('items.deleteAccount')}
            last
            onPress={confirmDelete}
          />
        </Card>
        <Typography
          color="textMuted"
          style={styles.sectionNote}
          variant="caption"
        >
          {identity ? t('signedInNotice') : t('guestNotice')}
        </Typography>
      </View>

      <View style={styles.section}>
        <Typography color="textSecondary" variant="label">
          {t('sections.legal')}
        </Typography>
        <Card padded={false}>
          <ProfileRow
            disabled
            icon={<ShieldCheck color={theme.colors.textMuted} size={21} />}
            label={t('items.privacy')}
          />
          <ProfileRow
            disabled
            icon={<FileText color={theme.colors.textMuted} size={21} />}
            label={t('items.terms')}
            last
          />
        </Card>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  content: {
    gap: 24,
    paddingTop: 20,
  },
  disabled: {
    opacity: 0.48,
  },
  header: {
    gap: 6,
  },
  identityCard: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
    padding: 20,
  },
  identityCopy: {
    flex: 1,
    gap: 3,
  },
  planActions: {
    gap: 6,
  },
  profileEditor: {
    gap: 12,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
    minHeight: 48,
    paddingHorizontal: 14,
  },
  planCard: {
    gap: 18,
    padding: 20,
  },
  planCopy: {
    flex: 1,
    gap: 4,
  },
  planHeading: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 14,
  },
  planIcon: {
    alignItems: 'center',
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  row: {
    minHeight: 64,
    paddingVertical: 8,
    width: '100%',
  },
  rowContent: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 14,
    minHeight: 48,
    paddingHorizontal: 18,
    width: '100%',
  },
  rowIcon: {
    alignItems: 'center',
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  rowLabel: {
    flex: 1,
    minWidth: 0,
  },
  section: {
    gap: 10,
  },
  sectionNote: {
    paddingHorizontal: 4,
  },
})
