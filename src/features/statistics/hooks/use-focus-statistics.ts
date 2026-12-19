import { useQuery } from '@tanstack/react-query'

import { getRepositories } from '@/database/runtime'
import { getActiveProfileId } from '@/services/supabase/active-identity'
import { useAuthStore } from '@/stores/auth-store'
import { createStatisticsBoundaries, subtractLocalDays } from '@/utils/date'

export const useFocusStatistics = () => {
  const userId = useAuthStore(
    (state) => state.identity?.id ?? getActiveProfileId(),
  )
  return useQuery({
    queryKey: ['sessions', 'statistics', userId],
    queryFn: async () => {
      const now = new Date()
      const repositories = getRepositories()
      const [statistics, activity] = await Promise.all([
        repositories.sessions.getStatistics(
          userId,
          createStatisticsBoundaries(now),
        ),
        repositories.sessions.getDailyActivity(
          userId,
          subtractLocalDays(now, 27),
          now.getTime() + 1,
        ),
      ])

      return { activity, statistics }
    },
  })
}
