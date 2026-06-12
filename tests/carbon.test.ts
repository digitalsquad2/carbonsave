import { describe, it, expect } from 'vitest'
import { EMISSION_FACTORS, carbonSaved, pointsFromCarbon } from '@/lib/carbon'

describe('carbon', () => {
  it('train 10km saves 1.51kg vs car', () => {
    expect(carbonSaved('train', 10, 'car')).toBeCloseTo(1.51, 2)
  })
  it('points = saved * 100', () => {
    expect(pointsFromCarbon(1.51)).toBe(151)
  })
  it('floors negative savings at 0', () => {
    expect(carbonSaved('motorcycle', 10, 'motorcycle')).toBe(0)
  })
  it('walk has zero factor', () => {
    expect(EMISSION_FACTORS.walk).toBe(0)
  })
  it('motorcycle vs car baseline saves 0.089/km', () => {
    expect(carbonSaved('motorcycle', 10, 'car')).toBeCloseTo(0.89, 2)
  })
})
