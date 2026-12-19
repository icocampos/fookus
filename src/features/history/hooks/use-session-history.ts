import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { getRepositories } from '@/database/runtime'
import { getActiveProfileId } from '@/services/supabase/active-identity'
import { useAuthStore } from '@/stores/auth-store'

export const sessionHistoryQueryKey = ['sessions', 'history'] as const

export const useSessionHistory = () => {
  const userId = useAuthStore(
    (state) => state.identity?.id ?? getActiveProfileId(),
  )
  return useQuery({
    queryKey: [...sessionHistoryQueryKey, userId],
    queryFn: () =>
      getRepositories().sessions.listHistory({
        userId,
        limit: 200,
      }),
  })
}

export const useDeleteSession = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (sessionId: string) =>
      getRepositories().sessions.delete(getActiveProfileId(), sessionId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['sessions'] })
    },
  })
}
