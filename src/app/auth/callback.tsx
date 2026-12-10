import { Redirect, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'

import { LoadingState } from '@/components/feedback/loading-state'
import { consumeAuthCallback } from '@/services/supabase/auth'

export default function AuthCallbackRoute() {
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

  return done ? (
    <Redirect href="/(tabs)" />
  ) : (
    <LoadingState label="Completing sign in…" />
  )
}
