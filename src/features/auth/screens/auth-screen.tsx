import { router } from 'expo-router'
import { useState } from 'react'
import { Alert, StyleSheet, TextInput, View } from 'react-native'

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
} from '@/services/supabase/auth'
import { useAuthStore } from '@/stores/auth-store'
import { useTheme } from '@/theme'

type Mode = 'sign-in' | 'sign-up' | 'recovery'

export function AuthScreen() {
  const { theme } = useTheme()
  const isConfigured = useAuthStore((state) => state.isConfigured)
  const continueAsGuest = useAuthStore((state) => state.continueAsGuest)
  const [mode, setMode] = useState<Mode>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const run = async (action: () => Promise<void>) => {
    setLoading(true)
    try {
      await action()
      if (mode !== 'recovery') router.replace('/(tabs)')
    } catch (error) {
      Alert.alert(
        'Authentication error',
        error instanceof Error ? error.message : String(error),
      )
    } finally {
      setLoading(false)
    }
  }

  const submit = () =>
    run(async () => {
      if (mode === 'recovery') {
        await requestPasswordRecovery(email)
        Alert.alert('Check your email', 'We sent you a password recovery link.')
        setMode('sign-in')
      } else if (mode === 'sign-up') {
        const result = await signUpWithPassword(email, password)
        if (result.requiresVerification)
          Alert.alert(
            'Check your email',
            'Confirm your email before signing in.',
          )
      } else {
        await signInWithPassword(email, password)
      }
    })

  return (
    <Screen contentContainerStyle={styles.content} scroll>
      <View style={styles.heading}>
        <Typography variant="titleLarge">
          {mode === 'sign-up'
            ? 'Create account'
            : mode === 'recovery'
              ? 'Recover password'
              : 'Welcome back'}
        </Typography>
        <Typography color="textSecondary" variant="body">
          Sign in to keep your identity available across devices. Focus remains
          available offline.
        </Typography>
      </View>

      {!isConfigured ? (
        <Card style={styles.card}>
          <Typography color="textSecondary" variant="body">
            Cloud accounts are not configured in this build. You can continue
            with an isolated local guest profile.
          </Typography>
        </Card>
      ) : (
        <Card style={styles.card}>
          <TextInput
            accessibilityLabel="Email"
            autoCapitalize="none"
            autoComplete="email"
            inputMode="email"
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={theme.colors.textMuted}
            style={[
              styles.input,
              {
                borderColor: theme.colors.borderStrong,
                color: theme.colors.textPrimary,
              },
            ]}
            value={email}
          />
          {mode !== 'recovery' ? (
            <TextInput
              accessibilityLabel="Password"
              autoComplete={
                mode === 'sign-up' ? 'new-password' : 'current-password'
              }
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor={theme.colors.textMuted}
              secureTextEntry
              style={[
                styles.input,
                {
                  borderColor: theme.colors.borderStrong,
                  color: theme.colors.textPrimary,
                },
              ]}
              value={password}
            />
          ) : null}
          <Button
            disabled={!email || (mode !== 'recovery' && password.length < 8)}
            fullWidth
            label={
              mode === 'sign-up'
                ? 'Create account'
                : mode === 'recovery'
                  ? 'Send recovery link'
                  : 'Sign in'
            }
            loading={loading}
            onPress={submit}
          />
          {mode === 'sign-in' ? (
            <>
              <Button
                fullWidth
                label="Continue with Google"
                onPress={() => void run(() => signInWithOAuth('google'))}
                variant="secondary"
              />
              <Button
                fullWidth
                label="Continue with Apple"
                onPress={() => void run(signInWithApple)}
                variant="secondary"
              />
              <Button
                fullWidth
                label="Forgot password?"
                onPress={() => setMode('recovery')}
                variant="ghost"
              />
            </>
          ) : null}
          <Button
            fullWidth
            label={
              mode === 'sign-up'
                ? 'Already have an account'
                : 'Create an account'
            }
            onPress={() => setMode(mode === 'sign-up' ? 'sign-in' : 'sign-up')}
            variant="ghost"
          />
        </Card>
      )}
      <Button
        fullWidth
        label="Continue as guest"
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
