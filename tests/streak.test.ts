import { describe, it, expect } from 'vitest'
import { nextStreak } from '@/lib/streak'

describe('nextStreak', () => {
  it('starts at 1 when there is no prior trip', () => {
    expect(nextStreak(0, null, '2026-06-06')).toBe(1)
  })
  it('increments when the last trip was yesterday', () => {
    expect(nextStreak(3, '2026-06-05', '2026-06-06')).toBe(4)
  })
  it('stays the same when another trip happens the same day', () => {
    expect(nextStreak(3, '2026-06-06', '2026-06-06')).toBe(3)
  })
  it('resets to 1 when a day was missed', () => {
    expect(nextStreak(5, '2026-06-03', '2026-06-06')).toBe(1)
  })
})
