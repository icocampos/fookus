import 'react-native-url-polyfill/auto'

import { createClient } from '@supabase/supabase-js'

import { env } from '@/config/env'

import { secureSessionStorage } from './secure-storage'

const url = env.EXPO_PUBLIC_SUPABASE_URL
const publishableKey = env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY

export const supabase =
  url && publishableKey
    ? createClient(url, publishableKey, {
        auth: {
          storage: secureSessionStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
          flowType: 'pkce',
        },
      })
    : null
