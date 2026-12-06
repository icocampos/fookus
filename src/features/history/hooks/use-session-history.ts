import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { DEFAULT_LOCAL_PROFILE_ID } from '@/database/repositories'
import { getRepositories } from '@/database/runtime'

export const sessionHistoryQueryKey = ['sessions', 'history'] as const

export const useSessionHistory = () =>
  useQuery({
    queryKey: sessionHistoryQueryKey,
    queryFn: () =>
      getRepositories().sessions.listHistory({
        userId: DEFAULT_LOCAL_PROFILE_ID,
        limit: 200,
      }),
  })

export const useDeleteSession = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (sessionId: string) =>
      getRepositories().sessions.delete(DEFAULT_LOCAL_PROFILE_ID, sessionId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['sessions'] })
    },
  })
}
