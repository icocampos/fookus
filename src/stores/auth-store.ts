import { AppState } from 'react-native'
import { create } from 'zustand'

import { getRepositories } from '@/database/runtime'
import { queryClient } from '@/providers/query-client'
import {
  getActiveProfileId,
  GUEST_PROFILE_ID,
  setActiveProfileId,
} from '@/services/supabase/active-identity'
import { supabase } from '@/services/supabase/client'
import {
  clearCachedIdentity,
  readCachedIdentity,
  writeCachedIdentity,
  type AuthIdentity,
} from '@/services/supabase/identity-cache'
import { useFocusSessionStore } from '@/stores/focus-session-store'
import { usePreferencesStore } from '@/stores/preferences-store'

import type { Session } from '@supabase/supabase-js'

type AuthStatus = 'loading' | 'guest' | 'authenticated'

interface AuthState {
  readonly status: AuthStatus
  readonly session: Session | null
  readonly identity: AuthIdentity | null
  readonly isConfigured: boolean
  readonly isOfflineIdentity: boolean
  readonly error: string | null
  initialize(): Promise<void>
  continueAsGuest(): Promise<void>
  signOut(): Promise<void>
}

let initialized = false
let transitionQueue = Promise.resolve()

const identityFromSession = (session: Session): AuthIdentity => ({
  id: session.user.id,
  email: session.user.email ?? null,
  displayName:
    typeof session.user.user_metadata.full_name === 'string'
      ? session.user.user_metadata.full_name
      : null,
})

const transitionLocalIdentity = async (
  identity: AuthIdentity | null,
  recoverFocus: boolean,
) => {
  const nextProfileId = identity?.id ?? GUEST_PROFILE_ID
  const previousProfileId = getActiveProfileId()
  const identityChanged = previousProfileId !== nextProfileId
  const repositories = getRepositories()

  if (identityChanged) {
    const focus = useFocusSessionStore.getState()
    if (focus.session) await focus.emergencyExit()
    focus.dismissCompletedSession()
  }

  setActiveProfileId(nextProfileId)
  await repositories.localProfiles.ensure(nextProfileId, {
    authUserId: identity?.id ?? null,
    displayName: identity?.displayName ?? null,
  })

  if (identityChanged) {
    const settings = await repositories.settings.get(nextProfileId)
    if (settings) usePreferencesStore.getState().replaceFromProfile(settings)
    queryClient.clear()
    if (recoverFocus) await useFocusSessionStore.getState().recover()
  }
}

const applySession = async (
  session: Session | null,
  options: {
    readonly recoverFocus: boolean
    readonly clearIdentityCache?: boolean
  },
) => {
  const identity = session ? identityFromSession(session) : null
  await transitionLocalIdentity(identity, options.recoverFocus)

  if (identity) await writeCachedIdentity(identity)
  else if (options.clearIdentityCache) await clearCachedIdentity()

  useAuthStore.setState({
    session,
    identity,
    status: identity ? 'authenticated' : 'guest',
    isOfflineIdentity: false,
    error: null,
  })
}

const enqueueSession = (
  session: Session | null,
  options: {
    readonly recoverFocus: boolean
    readonly clearIdentityCache?: boolean
  },
) => {
  transitionQueue = transitionQueue
    .catch(() => undefined)
    .then(() => applySession(session, options))
  return transitionQueue
}

export const synchronizeAuthSession = (session: Session | null) =>
  enqueueSession(session, { recoverFocus: true })

export const useAuthStore = create<AuthState>((set) => ({
  status: 'loading',
  session: null,
  identity: null,
  isConfigured: supabase !== null,
  isOfflineIdentity: false,
  error: null,
  async initialize() {
    if (initialized) return transitionQueue
    initialized = true

    if (!supabase) {
      await enqueueSession(null, {
        recoverFocus: false,
        clearIdentityCache: true,
      })
      return
    }
    const client = supabase

    try {
      const { data, error } = await client.auth.getSession()
      if (error) throw error
      await enqueueSession(data.session, { recoverFocus: false })
    } catch (error) {
      const cachedIdentity = await readCachedIdentity()
      if (cachedIdentity) {
        await transitionLocalIdentity(cachedIdentity, false)
        set({
          session: null,
          identity: cachedIdentity,
          status: 'authenticated',
          isOfflineIdentity: true,
          error: error instanceof Error ? error.message : String(error),
        })
      } else {
        await enqueueSession(null, { recoverFocus: false })
        set({ error: error instanceof Error ? error.message : String(error) })
      }
    }

    client.auth.onAuthStateChange((_event, session) => {
      void enqueueSession(session, {
        recoverFocus: true,
        clearIdentityCache: session === null,
      })
    })
    AppState.addEventListener('change', (state) => {
      if (state === 'active') client.auth.startAutoRefresh()
      else client.auth.stopAutoRefresh()
    })
  },
  async continueAsGuest() {
    if (supabase) await supabase.auth.signOut({ scope: 'local' })
    await enqueueSession(null, {
      recoverFocus: true,
      clearIdentityCache: true,
    })
  },
  async signOut() {
    if (supabase) {
      const { error } = await supabase.auth.signOut({ scope: 'local' })
      if (error) throw error
    }
    await enqueueSession(null, {
      recoverFocus: true,
      clearIdentityCache: true,
    })
  },
}))
