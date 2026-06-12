import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

interface Body {
  reward_id: string
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: Body
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }
  if (!body.reward_id) {
    return NextResponse.json({ error: 'Missing reward_id' }, { status: 400 })
  }

  // Load reward + user balance
  const [{ data: reward }, { data: profile }] = await Promise.all([
    supabase
      .from('rewards')
      .select('id, name, points_cost, stock_count, is_active, expires_at')
      .eq('id', body.reward_id)
      .single(),
    supabase.from('users').select('total_points').eq('id', user.id).single(),
  ])

  if (!reward || !reward.is_active) {
    return NextResponse.json({ error: 'Reward unavailable' }, { status: 404 })
  }
  if (reward.expires_at && Date.parse(reward.expires_at) < Date.now()) {
    return NextResponse.json({ error: 'Reward expired' }, { status: 400 })
  }
  if (reward.stock_count <= 0) {
    return NextResponse.json({ error: 'Out of stock' }, { status: 409 })
  }
  if (!profile || profile.total_points < reward.points_cost) {
    return NextResponse.json({ error: 'Not enough points' }, { status: 402 })
  }

  // Claim an unclaimed voucher code
  const { data: voucher } = await supabase
    .from('voucher_codes')
    .select('id, code')
    .eq('reward_id', reward.id)
    .eq('claimed', false)
    .limit(1)
    .maybeSingle()

  if (!voucher) {
    return NextResponse.json({ error: 'No codes left' }, { status: 409 })
  }

  // Mark code claimed (guard against double-claim with the claimed=false filter)
  const { error: claimErr, count } = await supabase
    .from('voucher_codes')
    .update({ claimed: true }, { count: 'exact' })
    .eq('id', voucher.id)
    .eq('claimed', false)
  if (claimErr || !count) {
    return NextResponse.json({ error: 'Code already taken, try again' }, { status: 409 })
  }

  // Decrement stock, deduct points, record redemption + ledger
  await Promise.all([
    supabase
      .from('rewards')
      .update({ stock_count: reward.stock_count - 1 })
      .eq('id', reward.id),
    supabase
      .from('users')
      .update({ total_points: profile.total_points - reward.points_cost })
      .eq('id', user.id),
  ])

  await supabase.from('redemptions').insert({
    user_id: user.id,
    reward_id: reward.id,
    voucher_code: voucher.code,
    status: 'used',
  })

  await supabase.from('points_ledger').insert({
    user_id: user.id,
    reward_id: reward.id,
    type: 'redeem',
    amount: -reward.points_cost,
  })

  await supabase.from('activity_feed').insert({
    user_id: user.id,
    type: 'redemption',
    payload: { reward_name: reward.name, points_cost: reward.points_cost },
  })

  return NextResponse.json({ voucher_code: voucher.code, reward_name: reward.name })
}
