import { createStatisticsBoundaries, subtractLocalDays } from '../date'

describe('statistics date boundaries', () => {
  it('creates local day, Monday-week, and month boundaries', () => {
    const now = new Date(2026, 11, 2, 15, 45, 30, 123)
    const boundaries = createStatisticsBoundaries(now)

    expect(boundaries).toEqual({
      dayStartUtcMs: new Date(2026, 11, 2).getTime(),
      weekStartUtcMs: new Date(2026, 10, 30).getTime(),
      monthStartUtcMs: new Date(2026, 11, 1).getTime(),
      nowUtcMs: now.getTime(),
      todayLocalDate: '2026-12-02',
    })
  })

  it('moves a Sunday into the previous Monday-based week', () => {
    const boundaries = createStatisticsBoundaries(new Date(2026, 0, 4, 10, 30))

    expect(boundaries.weekStartUtcMs).toBe(new Date(2025, 11, 29).getTime())
    expect(boundaries.monthStartUtcMs).toBe(new Date(2026, 0, 1).getTime())
  })

  it('subtracts local calendar days without mutating the source date', () => {
    const source = new Date(2026, 2, 10, 18, 15)

    expect(subtractLocalDays(source, 3)).toBe(new Date(2026, 2, 7).getTime())
    expect(source).toEqual(new Date(2026, 2, 10, 18, 15))
  })
})
