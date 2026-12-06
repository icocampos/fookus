import type { StatisticsPeriodBoundaries } from '@/database/repositories'

const toLocalDateKey = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export const createStatisticsBoundaries = (
  now = new Date(),
): StatisticsPeriodBoundaries => {
  const dayStart = new Date(now)
  dayStart.setHours(0, 0, 0, 0)

  const weekStart = new Date(dayStart)
  const mondayOffset = (weekStart.getDay() + 6) % 7
  weekStart.setDate(weekStart.getDate() - mondayOffset)

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

  return {
    dayStartUtcMs: dayStart.getTime(),
    weekStartUtcMs: weekStart.getTime(),
    monthStartUtcMs: monthStart.getTime(),
    nowUtcMs: now.getTime(),
    todayLocalDate: toLocalDateKey(now),
  }
}

export const subtractLocalDays = (date: Date, count: number): number => {
  const result = new Date(date)
  result.setHours(0, 0, 0, 0)
  result.setDate(result.getDate() - count)

  return result.getTime()
}
