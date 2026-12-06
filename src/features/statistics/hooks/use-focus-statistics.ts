import { useQuery } from '@tanstack/react-query'

import { DEFAULT_LOCAL_PROFILE_ID } from '@/database/repositories'
import { getRepositories } from '@/database/runtime'
import { createStatisticsBoundaries, subtractLocalDays } from '@/utils/date'

export const useFocusStatistics = () =>
  useQuery({
    queryKey: ['sessions', 'statistics'],
    queryFn: async () => {
      const now = new Date()
      const repositories = getRepositories()
      const [statistics, activity] = await Promise.all([
        repositories.sessions.getStatistics(
          DEFAULT_LOCAL_PROFILE_ID,
          createStatisticsBoundaries(now),
        ),
        repositories.sessions.getDailyActivity(
          DEFAULT_LOCAL_PROFILE_ID,
          subtractLocalDays(now, 27),
          now.getTime() + 1,
        ),
      ])

      return { activity, statistics }
    },
  })
