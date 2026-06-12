import { describe, it, expect } from 'vitest'
import { computeTrip, validateTripSpeed } from '@/lib/trip'

describe('computeTrip', () => {
  it('computes 151 points for 10km train vs car baseline', () => {
    const result = computeTrip('train', 10, 'car')
    expect(result.co2_saved_kg).toBeCloseTo(1.51, 2)
    expect(result.points_earned).toBe(151)
  })
  it('zero savings for car vs car', () => {
    const result = computeTrip('car', 10, 'car')
    expect(result.co2_saved_kg).toBe(0)
    expect(result.points_earned).toBe(0)
  })
})

describe('validateTripSpeed', () => {
  it('accepts a realistic walk (5 km/h)', () => {
    expect(validateTripSpeed('walk', 5, 3600).ok).toBe(true)
  })
  it('flags a walk at 60 km/h', () => {
    // 10 km in 600s = 60 km/h
    expect(validateTripSpeed('walk', 10, 600).ok).toBe(false)
  })
  it('accepts a train at 80 km/h', () => {
    // 40 km in 1800s = 80 km/h
    expect(validateTripSpeed('train', 40, 1800).ok).toBe(true)
  })
  it('passes when duration is unknown', () => {
    expect(validateTripSpeed('walk', 10, 0).ok).toBe(true)
  })
})
