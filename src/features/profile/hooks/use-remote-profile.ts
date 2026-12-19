import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  getRemoteProfile,
  updateRemoteProfile,
} from '@/services/supabase/profile'
import { useAuthStore } from '@/stores/auth-store'

export const useRemoteProfile = () => {
  const identity = useAuthStore((state) => state.identity)
  const isOfflineIdentity = useAuthStore((state) => state.isOfflineIdentity)

  return useQuery({
    queryKey: ['remote-profile', identity?.id],
    queryFn: () => getRemoteProfile(identity!.id),
    enabled: Boolean(identity && !isOfflineIdentity),
  })
}

export const useUpdateRemoteProfile = () => {
  const identity = useAuthStore((state) => state.identity)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (displayName: string) => {
      if (!identity) throw new Error('Authentication required.')
      return updateRemoteProfile(identity.id, displayName)
    },
    onSuccess: async (profile) => {
      queryClient.setQueryData(['remote-profile', profile.userId], profile)
    },
  })
}
