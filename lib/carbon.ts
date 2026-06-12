export type Mode = 'car' | 'motorcycle' | 'bus' | 'train' | 'bicycle' | 'walk'
export type Baseline = 'car' | 'motorcycle'

export const EMISSION_FACTORS: Record<Mode, number> = {
  car: 0.192,
  motorcycle: 0.103,
  bus: 0.105,
  train: 0.041,
  bicycle: 0,
  walk: 0,
}

export function carbonSaved(mode: Mode, km: number, baseline: Baseline): number {
  const saved = (EMISSION_FACTORS[baseline] - EMISSION_FACTORS[mode]) * km
  return Math.max(0, saved)
}

export function pointsFromCarbon(kg: number): number {
  return Math.round(kg * 100)
}
