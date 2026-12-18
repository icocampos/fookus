import { Redirect, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { LoadingState } from '@/components/feedback/loading-state'
import { consumeAuthCallback } from '@/services/supabase/auth'

export default function AuthCallbackRoute() {
  const { t } = useTranslation('auth')
  const params = useLocalSearchParams()
  const [done, setDone] = useState(false)

  useEffect(() => {
    const query = new URLSearchParams(
      Object.entries(params).flatMap(([key, value]) =>
        typeof value === 'string' ? [[key, value]] : [],
      ),
    ).toString()
    void consumeAuthCallback(`fookus://auth/callback?${query}`).finally(() =>
      setDone(true),
    )
  }, [params])

  const isRecovery = params.recovery === '1'

  return done ? (
    <Redirect
      href={
        isRecovery
          ? { pathname: '/auth', params: { mode: 'update-password' } }
          : '/(tabs)'
      }
    />
  ) : (
    <LoadingState label={t('completing')} />
  )
}
