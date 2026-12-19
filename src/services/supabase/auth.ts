import * as AppleAuthentication from 'expo-apple-authentication'
import * as Crypto from 'expo-crypto'
import * as Linking from 'expo-linking'
import * as WebBrowser from 'expo-web-browser'
import { Platform } from 'react-native'

import { synchronizeAuthSession } from '@/stores/auth-store'

import { supabase } from './client'

import type { Provider } from '@supabase/supabase-js'

WebBrowser.maybeCompleteAuthSession()

const requireClient = () => {
  if (!supabase) throw new Error('Supabase is not configured for this build.')
  return supabase
}

export const signInWithPassword = async (email: string, password: string) => {
  const { data, error } = await requireClient().auth.signInWithPassword({
    email: email.trim(),
    password,
  })
  if (error) throw error
  await synchronizeAuthSession(data.session)
}

export const signUpWithPassword = async (email: string, password: string) => {
  const redirectTo = Linking.createURL('/auth/callback')
  const { data, error } = await requireClient().auth.signUp({
    email: email.trim(),
    password,
    options: { emailRedirectTo: redirectTo },
  })
  if (error) throw error
  if (data.session) await synchronizeAuthSession(data.session)
  return { requiresVerification: data.session === null }
}

export const requestPasswordRecovery = async (email: string) => {
  const { error } = await requireClient().auth.resetPasswordForEmail(
    email.trim(),
    {
      redirectTo: Linking.createURL('/auth/callback', {
        queryParams: { recovery: '1' },
      }),
    },
  )
  if (error) throw error
}

export const updatePassword = async (password: string) => {
  const { error } = await requireClient().auth.updateUser({ password })
  if (error) throw error
}

export const consumeAuthCallback = async (url: string) => {
  const client = requireClient()
  const parsed = Linking.parse(url)
  const fragment = url.split('#')[1]
  const params = new URLSearchParams(fragment ?? url.split('?')[1] ?? '')
  const callbackError =
    params.get('error_description') ??
    params.get('error') ??
    (typeof parsed.queryParams?.error_description === 'string'
      ? parsed.queryParams.error_description
      : null)
  if (callbackError) throw new Error(callbackError)

  const code =
    typeof parsed.queryParams?.code === 'string'
      ? parsed.queryParams.code
      : null
  if (code) {
    const { data, error } = await client.auth.exchangeCodeForSession(code)
    if (error) throw error
    await synchronizeAuthSession(data.session)
    return
  }

  const accessToken = params.get('access_token')
  const refreshToken = params.get('refresh_token')
  if (accessToken && refreshToken) {
    const { data, error } = await client.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    })
    if (error) throw error
    await synchronizeAuthSession(data.session)
    return
  }

  throw new Error('Authentication callback did not include a session code.')
}

export const signInWithOAuth = async (provider: Provider) => {
  const client = requireClient()
  const redirectTo = Linking.createURL('/auth/callback')
  const { data, error } = await client.auth.signInWithOAuth({
    provider,
    options: { redirectTo, skipBrowserRedirect: true },
  })
  if (error) throw error
  if (!data.url)
    throw new Error('The authentication provider did not return a URL.')

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo)
  if (result.type !== 'success') return 'cancelled' as const
  await consumeAuthCallback(result.url)
  return 'completed' as const
}

export const signInWithApple = async () => {
  if (Platform.OS !== 'ios') return signInWithOAuth('apple')

  const rawNonce = Crypto.randomUUID()
  const hashedNonce = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    rawNonce,
  )
  let credential: AppleAuthentication.AppleAuthenticationCredential
  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
      nonce: hashedNonce,
    })
  } catch (error) {
    if (isAppleCancellation(error)) return 'cancelled' as const
    throw error
  }
  if (!credential.identityToken)
    throw new Error('Apple did not return an identity token.')

  const client = requireClient()
  const { data, error } = await client.auth.signInWithIdToken({
    provider: 'apple',
    token: credential.identityToken,
    nonce: rawNonce,
  })
  if (error) throw error
  await synchronizeAuthSession(data.session)

  const fullName = [
    credential.fullName?.givenName,
    credential.fullName?.familyName,
  ]
    .filter((part): part is string => Boolean(part))
    .join(' ')
  if (fullName) {
    await client.auth.updateUser({ data: { full_name: fullName } })
  }
  return 'completed' as const
}

const isAppleCancellation = (error: unknown) =>
  typeof error === 'object' &&
  error !== null &&
  'code' in error &&
  error.code === 'ERR_REQUEST_CANCELED'

export const deleteAccount = async () => {
  const client = requireClient()
  const { error } = await client.rpc('delete_user_account')
  if (error) throw error
  try {
    await client.auth.signOut({ scope: 'local' })
  } finally {
    await synchronizeAuthSession(null)
  }
}
