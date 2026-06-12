import { describe, it, expect } from 'vitest'
import { co2Equivalence } from '@/lib/equivalences'

describe('co2Equivalence', () => {
  it('returns a phone-charge equivalence for small amounts', () => {
    const result = co2Equivalence(0.5)
    expect(result).toMatch(/phone charge/i)
  })
  it('returns a tree-month equivalence for larger amounts', () => {
    const result = co2Equivalence(20)
    expect(result).toMatch(/tree/i)
  })
  it('handles zero gracefully', () => {
    expect(co2Equivalence(0)).toMatch(/0/)
  })
})
