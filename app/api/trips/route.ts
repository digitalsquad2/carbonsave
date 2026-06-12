import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { computeTrip, validateTripSpeed } from '@/lib/trip'
import { nextStreak } from '@/lib/streak'
import type { Mode } from '@/lib/carbon'

interface TripBody {
  mode: Mode
  distance_km: number
  route_polyline?: string | null
  started_at?: string | null
  ended_at?: string | null
}

const VALID_MODES: Mode[] = ['car', 'motorcycle', 'bus', 'train', 'bicycle', 'walk']

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: TripBody
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { mode, distance_km, route_polyline, started_at, ended_at } = body

  if (!VALID_MODES.includes(mode)) {
    return NextResponse.json({ error: 'Invalid transport mode' }, { status: 400 })
  }
  if (typeof distance_km !== 'number' || distance_km <= 0 || distance_km > 1000) {
    return NextResponse.json({ error: 'Invalid distance' }, { status: 400 })
  }

  // Load baseline from the user's profile
  const { data: profile, error: profErr } = await supabase
    .from('users')
    .select('baseline_mode, streak_days, last_trip_date, total_points, total_co2_saved_kg')
    .eq('id', user.id)
    .single()
  if (profErr || !profile) {
    return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
  }

  const baseline = (profile.baseline_mode as 'car' | 'motorcycle') ?? 'car'
  const { co2_saved_kg, points_earned } = computeTrip(mode, distance_km, baseline)

  // Basic anti-fraud speed sanity check
  let status: 'verified' | 'flagged' = 'verified'
  if (started_at && ended_at) {
    const durationSec = (Date.parse(ended_at) - Date.parse(started_at)) / 1000
    const check = validateTripSpeed(mode, distance_km, durationSec)
    if (!check.ok) status = 'flagged'
  }

  // Insert the trip
  const { data: trip, error: tripErr } = await supabase
    .from('trips')
    .insert({
      user_id: user.id,
      transport_mode: mode,
      distance_km,
      co2_saved_kg,
      points_earned,
      route_polyline: route_polyline ?? null,
      started_at: started_at ?? null,
      ended_at: ended_at ?? null,
      status,
    })
    .select()
    .single()
  if (tripErr || !trip) {
    return NextResponse.json({ error: 'Could not save trip' }, { status: 500 })
  }

  // Only award points + update stats for verified trips
  if (status === 'verified') {
    const today = (ended_at ? new Date(ended_at) : new Date()).toISOString().slice(0, 10)
    const streak = nextStreak(profile.streak_days ?? 0, profile.last_trip_date, today)

    await supabase
      .from('users')
      .update({
        total_points: (profile.total_points ?? 0) + points_earned,
        total_co2_saved_kg: Number(
          ((profile.total_co2_saved_kg ?? 0) + co2_saved_kg).toFixed(3)
        ),
        streak_days: streak,
        last_trip_date: today,
      })
      .eq('id', user.id)

    await supabase.from('points_ledger').insert({
      user_id: user.id,
      trip_id: trip.id,
      type: 'earn',
      amount: points_earned,
    })

    await supabase.from('activity_feed').insert({
      user_id: user.id,
      type: 'trip',
      payload: { trip_id: trip.id, mode, distance_km, co2_saved_kg, points_earned },
    })
  }

  return NextResponse.json({ trip, co2_saved_kg, points_earned, status })
}
