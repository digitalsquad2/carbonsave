import { type Mode, type Baseline, carbonSaved, pointsFromCarbon } from '@/lib/carbon'

// Maximum plausible average speed (km/h) per mode. Used for basic anti-fraud
// sanity checks — a "walk" logged at 60 km/h is rejected.
const MAX_SPEED_KMH: Record<Mode, number> = {
  walk: 12,
  bicycle: 45,
  motorcycle: 160,
  car: 200,
  bus: 120,
  train: 350,
}

export interface TripComputation {
  co2_saved_kg: number
  points_earned: number
}

export function computeTrip(
  mode: Mode,
  km: number,
  baseline: Baseline
): TripComputation {
  const co2 = carbonSaved(mode, km, baseline)
  return {
    co2_saved_kg: Number(co2.toFixed(3)),
    points_earned: pointsFromCarbon(co2),
  }
}

export interface SpeedCheck {
  ok: boolean
  speedKmh: number | null
}

export function validateTripSpeed(
  mode: Mode,
  km: number,
  durationSeconds: number
): SpeedCheck {
  if (durationSeconds <= 0) return { ok: true, speedKmh: null }
  const speedKmh = km / (durationSeconds / 3600)
  return { ok: speedKmh <= MAX_SPEED_KMH[mode], speedKmh }
}
