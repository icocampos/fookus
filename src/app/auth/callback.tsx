import { Redirect, router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { ErrorState } from '@/components/feedback/error-state'
import { LoadingState } from '@/components/feedback/loading-state'
import { consumeAuthCallback } from '@/services/supabase/auth'

export default function AuthCallbackRoute() {
  const { t } = useTranslation('auth')
  const params = useLocalSearchParams()
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const query = new URLSearchParams(
      Object.entries(params).flatMap(([key, value]) =>
        typeof value === 'string' ? [[key, value]] : [],
      ),
    ).toString()
    void consumeAuthCallback(`fookus://auth/callback?${query}`)
      .then(() => setDone(true))
      .catch((caught: unknown) =>
        setError(caught instanceof Error ? caught.message : String(caught)),
      )
  }, [params])

  const isRecovery = params.recovery === '1'

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => router.replace('/auth')}
        retryLabel={t('backToSignIn')}
        title={t('callbackError')}
      />
    )
  }

  return done ? (
    <Redirect href={isRecovery ? '/auth/update-password' : '/(tabs)'} />
  ) : (
    <LoadingState label={t('completing')} />
  )
}
