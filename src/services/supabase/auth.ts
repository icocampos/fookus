import * as AppleAuthentication from 'expo-apple-authentication'
import * as Crypto from 'expo-crypto'
import * as Linking from 'expo-linking'
import * as WebBrowser from 'expo-web-browser'
import { Platform } from 'react-native'

import { supabase } from './client'

import type { Provider } from '@supabase/supabase-js'

WebBrowser.maybeCompleteAuthSession()

const requireClient = () => {
  if (!supabase) throw new Error('Supabase is not configured for this build.')
  return supabase
}

export const signInWithPassword = async (email: string, password: string) => {
  const { error } = await requireClient().auth.signInWithPassword({
    email: email.trim(),
    password,
  })
  if (error) throw error
}

export const signUpWithPassword = async (email: string, password: string) => {
  const redirectTo = Linking.createURL('/auth/callback')
  const { data, error } = await requireClient().auth.signUp({
    email: email.trim(),
    password,
    options: { emailRedirectTo: redirectTo },
  })
  if (error) throw error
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
  const code =
    typeof parsed.queryParams?.code === 'string'
      ? parsed.queryParams.code
      : null
  if (code) {
    const { error } = await client.auth.exchangeCodeForSession(code)
    if (error) throw error
    return
  }

  const fragment = url.split('#')[1]
  const params = new URLSearchParams(fragment ?? url.split('?')[1] ?? '')
  const accessToken = params.get('access_token')
  const refreshToken = params.get('refresh_token')
  if (accessToken && refreshToken) {
    const { error } = await client.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    })
    if (error) throw error
  }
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
  if (result.type === 'success') await consumeAuthCallback(result.url)
}

export const signInWithApple = async () => {
  if (Platform.OS !== 'ios') return signInWithOAuth('apple')

  const nonce = Crypto.randomUUID()
  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
    nonce,
  })
  if (!credential.identityToken)
    throw new Error('Apple did not return an identity token.')

  const { error } = await requireClient().auth.signInWithIdToken({
    provider: 'apple',
    token: credential.identityToken,
    nonce,
  })
  if (error) throw error
}

export const deleteAccount = async () => {
  const client = requireClient()
  const { error } = await client.rpc('delete_user_account')
  if (error) throw error
  await client.auth.signOut({ scope: 'local' })
}
