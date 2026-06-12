import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

interface Body {
  activity_id: string
}

// Toggle a kudos reaction. Kudos are stored as a map of user_id -> true inside
// the target activity row's payload.kudos so the feed read stays a single query.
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
  if (!body.activity_id) {
    return NextResponse.json({ error: 'Missing activity_id' }, { status: 400 })
  }

  const { data: activity } = await supabase
    .from('activity_feed')
    .select('id, payload')
    .eq('id', body.activity_id)
    .single()
  if (!activity) {
    return NextResponse.json({ error: 'Activity not found' }, { status: 404 })
  }

  const payload = (activity.payload ?? {}) as Record<string, unknown>
  const kudos = { ...((payload.kudos as Record<string, boolean>) ?? {}) }
  if (kudos[user.id]) {
    delete kudos[user.id]
  } else {
    kudos[user.id] = true
  }

  const { error } = await supabase
    .from('activity_feed')
    .update({ payload: { ...payload, kudos } })
    .eq('id', activity.id)
  if (error) {
    return NextResponse.json({ error: 'Could not update kudos' }, { status: 500 })
  }

  return NextResponse.json({ kudos_count: Object.keys(kudos).length, liked: !!kudos[user.id] })
}
