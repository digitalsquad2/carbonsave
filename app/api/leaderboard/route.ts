import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Returns the Monday 00:00 (server-local treated as MYT) ISO string for the
// current week. Trips since then count toward the weekly board.
function weekStartISO(): string {
  const now = new Date()
  const day = now.getUTCDay() // 0=Sun..6=Sat
  const diff = (day + 6) % 7 // days since Monday
  const monday = new Date(now)
  monday.setUTCDate(now.getUTCDate() - diff)
  monday.setUTCHours(0, 0, 0, 0)
  return monday.toISOString()
}

export async function GET(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const board = searchParams.get('board') === 'points' ? 'points' : 'co2'
  const scope = searchParams.get('scope') === 'friends' ? 'friends' : 'global'
  const period = searchParams.get('period') === 'all' ? 'all' : 'weekly'

  // Determine the set of user ids in scope
  let scopeIds: string[] | null = null
  if (scope === 'friends') {
    const { data: follows } = await supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', user.id)
    scopeIds = [user.id, ...(follows ?? []).map((f) => f.following_id)]
  }

  let rows: { user_id: string; username: string; avatar_url: string | null; value: number }[] = []

  if (period === 'all') {
    // Use denormalized lifetime totals on the users table
    let q = supabase
      .from('users')
      .select('id, username, avatar_url, total_points, total_co2_saved_kg')
    if (scopeIds) q = q.in('id', scopeIds)
    const { data } = await q
    rows = (data ?? []).map((u) => ({
      user_id: u.id,
      username: u.username,
      avatar_url: u.avatar_url,
      value: board === 'points' ? u.total_points : Number(u.total_co2_saved_kg),
    }))
  } else {
    // Aggregate this week's verified trips
    let q = supabase
      .from('trips')
      .select('user_id, co2_saved_kg, points_earned, users(username, avatar_url)')
      .eq('status', 'verified')
      .gte('created_at', weekStartISO())
    if (scopeIds) q = q.in('user_id', scopeIds)
    const { data } = await q
    const agg = new Map<string, { username: string; avatar_url: string | null; value: number }>()
    for (const t of (data ?? []) as unknown as {
      user_id: string
      co2_saved_kg: number
      points_earned: number
      users: { username: string; avatar_url: string | null } | null
    }[]) {
      const prev = agg.get(t.user_id)
      const add = board === 'points' ? t.points_earned : Number(t.co2_saved_kg)
      if (prev) {
        prev.value += add
      } else {
        agg.set(t.user_id, {
          username: t.users?.username ?? 'unknown',
          avatar_url: t.users?.avatar_url ?? null,
          value: add,
        })
      }
    }
    rows = [...agg.entries()].map(([user_id, v]) => ({ user_id, ...v }))
  }

  rows.sort((a, b) => b.value - a.value)
  const ranked = rows.map((r, i) => ({ ...r, rank: i + 1 }))
  const top = ranked.slice(0, 10)
  const me = ranked.find((r) => r.user_id === user.id) ?? null

  return NextResponse.json({ board, scope, period, top, me })
}
