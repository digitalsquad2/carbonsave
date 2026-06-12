import type { Mode } from '@/lib/carbon'

export type TripStatus = 'pending' | 'verified' | 'flagged'

export interface User {
  id: string
  username: string
  avatar_url: string | null
  email: string | null
  baseline_mode: 'car' | 'motorcycle'
  home_lat: number | null
  home_lng: number | null
  total_points: number
  total_co2_saved_kg: number
  streak_days: number
  last_trip_date: string | null
  is_admin: boolean
  created_at: string
}

export interface Trip {
  id: string
  user_id: string
  transport_mode: Mode
  distance_km: number
  co2_saved_kg: number
  points_earned: number
  route_polyline: string | null
  started_at: string | null
  ended_at: string | null
  status: TripStatus
  created_at: string
}

export interface Reward {
  id: string
  name: string
  description: string | null
  partner: string | null
  points_cost: number
  stock_count: number
  expires_at: string | null
  is_active: boolean
}

export interface Redemption {
  id: string
  user_id: string
  reward_id: string
  voucher_code: string
  redeemed_at: string
  status: 'pending' | 'used' | 'expired'
}

export type ActivityType = 'trip' | 'kudos' | 'streak' | 'redemption'

export interface ActivityItem {
  id: string
  user_id: string
  type: ActivityType
  payload: Record<string, unknown>
  created_at: string
}

export interface Challenge {
  id: string
  title: string
  description: string | null
  type: 'streak' | 'co2_goal' | 'trip_count'
  target_value: number
  duration_days: number
  points_reward: number
  is_active: boolean
}
