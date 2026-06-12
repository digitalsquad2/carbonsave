import { createClient } from '@/lib/supabase/server'
import { co2Equivalence } from '@/lib/equivalences'
import Link from 'next/link'
import { Sprout, GMIcon } from '@/components/gm-icons'

export default async function SharePage({
  params,
}: {
  params: Promise<{ tripId: string }>
}) {
  const { tripId } = await params
  const supabase = await createClient()

  const { data: trip } = await supabase
    .from('trips')
    .select('transport_mode, distance_km, co2_saved_kg, points_earned, users(username)')
    .eq('id', tripId)
    .maybeSingle()

  if (!trip) {
    return (
      <div
        className="flex min-h-screen items-center justify-center"
        style={{ background: 'var(--gm-bg)', color: 'var(--gm-muted)', fontSize: 14 }}
      >
        Trip not found.
      </div>
    )
  }

  const t = trip as unknown as {
    transport_mode: string
    distance_km: number
    co2_saved_kg: number
    points_earned: number
    users: { username: string } | null
  }

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center px-6 py-12"
      style={{ background: 'linear-gradient(160deg, var(--gm-forest-2), var(--gm-forest))', color: 'var(--gm-on-forest)' }}
    >
      <div
        className="w-full max-w-sm text-center"
        style={{
          background: 'rgba(255,255,255,0.06)',
          borderRadius: 'var(--gm-r-xl)',
          padding: '34px 28px 30px',
          boxShadow: '0 30px 70px -20px rgba(0,0,0,0.5)',
        }}
      >
        <p style={{ fontSize: 13.5, color: 'var(--gm-on-forest-mut)', fontWeight: 600 }}>
          {t.users?.username ?? 'someone'} just went green
        </p>
        <div style={{ margin: '18px 0 14px' }}>
          <Sprout size={96} mood="cheer" accent="var(--gm-accent)" style={{ margin: '0 auto' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 8 }}>
          <span style={{ fontFamily: 'var(--font-bricolage), sans-serif', fontWeight: 800, fontSize: 52, letterSpacing: -1.5, lineHeight: 1 }}>
            {Number(t.co2_saved_kg).toFixed(2)}
          </span>
          <span style={{ fontSize: 18, fontWeight: 700, opacity: 0.75 }}>kg</span>
        </div>
        <p style={{ marginTop: 6, fontSize: 13, color: 'var(--gm-on-forest-mut)' }}>CO₂ saved vs driving</p>
        <p style={{ marginTop: 10, fontSize: 13.5 }}>{co2Equivalence(Number(t.co2_saved_kg))}</p>
        <div
          style={{
            marginTop: 20,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: 'rgba(255,255,255,0.1)',
            borderRadius: 99,
            padding: '10px 16px',
            fontSize: 13,
            fontWeight: 600,
            textTransform: 'capitalize',
          }}
        >
          <GMIcon name="route" size={15} stroke="var(--gm-accent)" />
          {t.transport_mode} · {Number(t.distance_km).toFixed(1)} km · +{t.points_earned} pts
        </div>
      </div>

      <p style={{ marginTop: 28, fontSize: 12, color: 'var(--gm-on-forest-mut)', textAlign: 'center' }}>
        Travel green. Earn rewards. Save the planet.
      </p>

      <Link
        href="/dashboard"
        style={{
          marginTop: 22,
          borderRadius: 99,
          background: 'var(--gm-accent)',
          color: 'var(--gm-accent-ink)',
          padding: '13px 28px',
          fontSize: 14,
          fontWeight: 800,
        }}
      >
        Open app
      </Link>
    </div>
  )
}
