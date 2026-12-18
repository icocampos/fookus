import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, TextInput, View } from 'react-native'

import { Screen } from '@/components/layout/screen'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Typography } from '@/components/ui/typography'
import {
  requestPasswordRecovery,
  signInWithApple,
  signInWithOAuth,
  signInWithPassword,
  signUpWithPassword,
  updatePassword,
} from '@/services/supabase/auth'
import { useAuthStore } from '@/stores/auth-store'
import { useTheme } from '@/theme'

type Mode = 'sign-in' | 'sign-up' | 'recovery' | 'update-password'

const MIN_PASSWORD_LENGTH = 8

export function AuthScreen() {
  const { t } = useTranslation('auth')
  const { theme } = useTheme()
  const params = useLocalSearchParams<{ mode?: string | string[] }>()
  const paramMode = Array.isArray(params.mode) ? params.mode[0] : params.mode
  const isConfigured = useAuthStore((state) => state.isConfigured)
  const continueAsGuest = useAuthStore((state) => state.continueAsGuest)
  const [mode, setMode] = useState<Mode>('sign-in')
  const [seenParam, setSeenParam] = useState(paramMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  if (paramMode !== seenParam) {
    setSeenParam(paramMode)
    if (paramMode === 'update-password') setMode('update-password')
  }

  const selectMode = (next: Mode) => {
    setError(null)
    setNotice(null)
    setPassword('')
    setMode(next)
  }

  const run = async (action: () => Promise<'stay' | 'enter'>) => {
    setLoading(true)
    setError(null)
    try {
      const result = await action()
      if (result === 'enter') router.replace('/(tabs)')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught))
    } finally {
      setLoading(false)
    }
  }

  const needsPassword = mode !== 'recovery'
  const canSubmit =
    (mode === 'update-password' || email.trim().length > 0) &&
    (!needsPassword || password.length >= MIN_PASSWORD_LENGTH)

  const submit = () =>
    void run(async () => {
      if (mode === 'recovery') {
        await requestPasswordRecovery(email)
        setNotice(t('recoverySent'))
        setMode('sign-in')
        return 'stay'
      }
      if (mode === 'update-password') {
        await updatePassword(password)
        setPassword('')
        setNotice(t('passwordUpdated'))
        return 'enter'
      }
      if (mode === 'sign-up') {
        const result = await signUpWithPassword(email, password)
        if (result.requiresVerification) {
          setNotice(t('verificationSent'))
          setMode('sign-in')
          return 'stay'
        }
        return 'enter'
      }
      await signInWithPassword(email, password)
      return 'enter'
    })

  const title =
    mode === 'sign-up'
      ? t('signUpTitle')
      : mode === 'recovery'
        ? t('recoveryTitle')
        : mode === 'update-password'
          ? t('updatePasswordTitle')
          : t('signInTitle')

  const passwordLabel =
    mode === 'update-password' ? t('newPasswordLabel') : t('passwordLabel')

  return (
    <Screen contentContainerStyle={styles.content} scroll>
      <View style={styles.heading}>
        <Typography variant="titleLarge">{title}</Typography>
        <Typography color="textSecondary" variant="body">
          {t('subtitle')}
        </Typography>
      </View>

      {!isConfigured ? (
        <Card style={styles.card}>
          <Typography color="textSecondary" variant="body">
            {t('unconfigured')}
          </Typography>
        </Card>
      ) : (
        <Card style={styles.card}>
          {notice ? (
            <Typography
              accessibilityLiveRegion="polite"
              color="success"
              variant="body"
            >
              {notice}
            </Typography>
          ) : null}
          {error ? (
            <Typography
              accessibilityLiveRegion="polite"
              accessibilityRole="alert"
              color="error"
              variant="body"
            >
              {error}
            </Typography>
          ) : null}
          {mode !== 'update-password' ? (
            <TextInput
              accessibilityLabel={t('emailLabel')}
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              inputMode="email"
              keyboardType="email-address"
              onChangeText={setEmail}
              placeholder={t('emailPlaceholder')}
              placeholderTextColor={theme.colors.textMuted}
              style={[
                styles.input,
                {
                  borderColor: theme.colors.borderStrong,
                  color: theme.colors.textPrimary,
                },
              ]}
              textContentType="emailAddress"
              value={email}
            />
          ) : null}
          {needsPassword ? (
            <>
              <TextInput
                accessibilityLabel={passwordLabel}
                autoCapitalize="none"
                autoComplete={
                  mode === 'sign-in' ? 'current-password' : 'new-password'
                }
                autoCorrect={false}
                onChangeText={setPassword}
                placeholder={
                  mode === 'update-password'
                    ? t('newPasswordPlaceholder')
                    : t('passwordPlaceholder')
                }
                placeholderTextColor={theme.colors.textMuted}
                secureTextEntry
                style={[
                  styles.input,
                  {
                    borderColor: theme.colors.borderStrong,
                    color: theme.colors.textPrimary,
                  },
                ]}
                textContentType={
                  mode === 'sign-in' ? 'password' : 'newPassword'
                }
                value={password}
              />
              <Typography color="textMuted" variant="caption">
                {t('passwordHint')}
              </Typography>
            </>
          ) : null}
          <Button
            disabled={!canSubmit}
            fullWidth
            label={
              mode === 'sign-up'
                ? t('signUp')
                : mode === 'recovery'
                  ? t('sendRecovery')
                  : mode === 'update-password'
                    ? t('updatePassword')
                    : t('signIn')
            }
            loading={loading}
            onPress={submit}
          />
          {mode === 'sign-in' ? (
            <>
              <Button
                disabled={loading}
                fullWidth
                label={t('google')}
                onPress={() =>
                  void run(async () => {
                    const result = await signInWithOAuth('google')
                    return result === 'cancelled' ? 'stay' : 'enter'
                  })
                }
                variant="secondary"
              />
              <Button
                disabled={loading}
                fullWidth
                label={t('apple')}
                onPress={() =>
                  void run(async () => {
                    const result = await signInWithApple()
                    return result === 'cancelled' ? 'stay' : 'enter'
                  })
                }
                variant="secondary"
              />
              <Button
                fullWidth
                label={t('forgotPassword')}
                onPress={() => selectMode('recovery')}
                variant="ghost"
              />
            </>
          ) : null}
          {mode !== 'update-password' ? (
            <Button
              fullWidth
              label={
                mode === 'sign-up'
                  ? t('alreadyHaveAccount')
                  : t('createAccount')
              }
              onPress={() =>
                selectMode(mode === 'sign-up' ? 'sign-in' : 'sign-up')
              }
              variant="ghost"
            />
          ) : null}
        </Card>
      )}
      <Button
        fullWidth
        disabled={loading}
        label={t('continueAsGuest')}
        onPress={() =>
          void continueAsGuest().then(() => router.replace('/(tabs)'))
        }
        variant="secondary"
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  content: {
    flexGrow: 1,
    gap: 24,
    justifyContent: 'center',
    paddingVertical: 32,
  },
  heading: { gap: 8 },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
    minHeight: 52,
    paddingHorizontal: 16,
  },
})
