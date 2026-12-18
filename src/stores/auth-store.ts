import { AppState } from 'react-native'
import { create } from 'zustand'

import { getRepositories } from '@/database/runtime'
import { setActiveProfileId } from '@/services/supabase/active-identity'
import { supabase } from '@/services/supabase/client'

import type { Session, User } from '@supabase/supabase-js'

type AuthStatus = 'loading' | 'guest' | 'authenticated'

interface AuthState {
  readonly status: AuthStatus
  readonly session: Session | null
  readonly user: User | null
  readonly isConfigured: boolean
  readonly error: string | null
  initialize(): Promise<void>
  continueAsGuest(): Promise<void>
  signOut(): Promise<void>
}

let initialized = false

const applySession = async (session: Session | null) => {
  const user = session?.user ?? null
  setActiveProfileId(user?.id ?? null)
  if (user) {
    await getRepositories().localProfiles.ensure(user.id, {
      authUserId: user.id,
      displayName:
        typeof user.user_metadata.full_name === 'string'
          ? user.user_metadata.full_name
          : null,
    })
  }
  useAuthStore.setState({
    session,
    user,
    status: user ? 'authenticated' : 'guest',
    error: null,
  })
}

export const useAuthStore = create<AuthState>((set) => ({
  status: 'loading',
  session: null,
  user: null,
  isConfigured: supabase !== null,
  error: null,
  async initialize() {
    if (initialized) return
    initialized = true

    if (!supabase) {
      await applySession(null)
      return
    }
    const client = supabase

    try {
      const { data, error } = await client.auth.getSession()
      if (error) set({ error: error.message })
      await applySession(data.session)
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : String(error),
      })
      await applySession(null)
    }

    client.auth.onAuthStateChange((_event, session) => {
      void applySession(session)
    })
    AppState.addEventListener('change', (state) => {
      if (state === 'active') client.auth.startAutoRefresh()
      else client.auth.stopAutoRefresh()
    })
  },
  async continueAsGuest() {
    await applySession(null)
  },
  async signOut() {
    if (supabase) {
      const { error } = await supabase.auth.signOut({ scope: 'local' })
      if (error) throw error
    }
    await applySession(null)
  },
}))
