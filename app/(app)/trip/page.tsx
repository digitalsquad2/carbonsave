'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { co2Equivalence } from '@/lib/equivalences'
import { GMIcon, ModeGlyph } from '@/components/gm-icons'
import { GMCelebrate, type CelebrateData } from '@/components/gm-ui'
import { MODE_META } from '@/components/gm-modes'
import { useTripTracker } from '@/components/trip-tracking'
import type { Mode } from '@/lib/carbon'

// Leaflet touches window — load the map only on the client.
const TripMap = dynamic(() => import('@/components/trip-map'), {
  ssr: false,
  loading: () => <div style={{ position: 'absolute', inset: 0, background: 'var(--gm-bg-2)' }} />,
})

const MODES: Mode[] = ['walk', 'bicycle', 'bus', 'train', 'motorcycle', 'car']

function fmtTime(totalSec: number): string {
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

const speeds: Record<Mode, number> = { walk: 5, bicycle: 18, bus: 24, train: 46, car: 38, motorcycle: 32 }

export default function TripPage() {
  const router = useRouter()
  const { tracking, mode, distance, seconds, points, current, error, setMode, start, stop, locate } = useTripTracker()
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [celebrate, setCelebrate] = useState<CelebrateData | null>(null)

  // Centre the map on the user as soon as the screen opens (before pressing Start).
  useEffect(() => {
    if (!tracking && !current) locate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const meta = MODE_META[mode]
  const liveSpeed = tracking ? speeds[mode] : 0

  async function finishTrip() {
    const trip = stop()

    if (trip.distance < 0.05) {
      setSaveError('Trip too short to log.')
      return
    }

    setSaving(true)
    setSaveError(null)
    const polyline = trip.points.map((p) => `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`).join(';')
    const res = await fetch('/api/trips', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: trip.mode,
        distance_km: Number(trip.distance.toFixed(3)),
        route_polyline: polyline,
        started_at: trip.startedAt,
        ended_at: new Date().toISOString(),
      }),
    })
    setSaving(false)

    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      setSaveError(data.error ?? 'Could not save trip.')
      return
    }

    const result: { co2_saved_kg: number; points_earned: number; status: string } = await res.json()
    if (result.status === 'flagged') {
      setCelebrate({
        title: 'Trip received',
        sub: 'This trip looked unusual and is pending review — no points awarded yet.',
        cta: 'Got it',
      })
    } else {
      setCelebrate({
        title: 'Trip logged! 🎉',
        sub: `You ${meta.verb} ${trip.distance.toFixed(1)} km instead of driving. ${co2Equivalence(result.co2_saved_kg)}`,
        stat: `−${result.co2_saved_kg.toFixed(2)} kg`,
        statLabel: `CO₂ avoided\n+${result.points_earned} points`,
        cta: 'Sweet!',
      })
    }
  }

  return (
    <div className="fixed inset-0 mx-auto flex max-w-md flex-col" style={{ background: 'var(--gm-bg)' }}>
      {/* ── Real map ── */}
      <div style={{ position: 'relative', flex: 1, overflow: 'hidden', background: 'var(--gm-bg-2)' }}>
        <TripMap points={points} current={current} color={meta.color} />

        {/* top bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '54px 16px 0',
          }}
        >
          <button
            onClick={() => router.push('/dashboard')}
            style={{
              width: 42,
              height: 42,
              borderRadius: '50%',
              border: 'none',
              cursor: 'pointer',
              background: 'var(--gm-surface)',
              boxShadow: 'var(--gm-shadow-sm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <GMIcon name="x" size={22} stroke="var(--gm-ink)" />
          </button>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              background: 'var(--gm-surface)',
              padding: '8px 14px',
              borderRadius: 99,
              boxShadow: 'var(--gm-shadow-sm)',
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: tracking ? '#FF5B5B' : 'var(--gm-faint)',
                animation: tracking ? 'gm-pulse 1.4s infinite' : 'none',
              }}
            />
            <span style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--gm-ink)', letterSpacing: 0.3 }}>
              {tracking ? 'RECORDING' : 'READY'}
            </span>
          </div>
          <div style={{ width: 42 }} />
        </div>

        {/* live distance chip */}
        {tracking && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 108,
              zIndex: 500,
              transform: 'translateX(-50%)',
              background: 'var(--gm-forest)',
              color: 'var(--gm-on-forest)',
              padding: '10px 18px',
              borderRadius: 99,
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              boxShadow: 'var(--gm-shadow)',
              animation: 'gm-pop 0.4s ease',
            }}
          >
            <GMIcon name="route" size={17} stroke="var(--gm-accent)" />
            <span style={{ fontWeight: 800, fontSize: 18 }}>{distance.toFixed(2)} km</span>
            <span style={{ fontSize: 12, opacity: 0.7 }}>tracked</span>
          </div>
        )}
      </div>

      {/* ── Control sheet ── */}
      <div
        style={{
          background: 'var(--gm-surface)',
          borderRadius: '28px 28px 0 0',
          padding: '18px 18px 30px',
          boxShadow: '0 -16px 40px -16px rgba(0,0,0,0.25)',
          position: 'relative',
          zIndex: 600,
        }}
      >
        <div style={{ width: 40, height: 4, borderRadius: 99, background: 'var(--gm-line)', margin: '0 auto 16px' }} />

        {/* mode picker */}
        <div style={{ display: 'flex', gap: 9, overflowX: 'auto', paddingBottom: 4, margin: '0 -2px 16px' }}>
          {MODES.map((mm) => {
            const m = MODE_META[mm]
            const active = mm === mode
            return (
              <button
                key={mm}
                onClick={() => !tracking && setMode(mm)}
                disabled={tracking}
                style={{
                  flex: '0 0 auto',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 5,
                  padding: '11px 4px 9px',
                  width: 64,
                  borderRadius: 'var(--gm-r-md)',
                  cursor: tracking ? 'default' : 'pointer',
                  border: active ? `2px solid ${m.color}` : '2px solid var(--gm-line-2)',
                  background: active ? `color-mix(in srgb, ${m.color} 9%, transparent)` : 'var(--gm-surface)',
                  opacity: tracking && !active ? 0.4 : 1,
                  transition: 'all 0.18s',
                }}
              >
                <ModeGlyph mode={m.glyph} size={26} stroke={active ? m.color : 'var(--gm-muted)'} />
                <span style={{ fontSize: 11.5, fontWeight: 700, color: active ? 'var(--gm-ink)' : 'var(--gm-muted)' }}>
                  {m.label}
                </span>
              </button>
            )
          })}
        </div>

        {/* live stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 16, textAlign: 'center' }}>
          <Stat big={fmtTime(seconds)} label="Time" />
          <Stat big={distance.toFixed(2)} label="km" mid />
          <Stat big={liveSpeed ? String(liveSpeed) : '—'} label="km/h" />
        </div>

        {(error || saveError) && (
          <p style={{ textAlign: 'center', fontSize: 13.5, color: '#FF5B5B', marginBottom: 12 }}>{saveError ?? error}</p>
        )}

        {/* big control */}
        {!tracking ? (
          <button
            onClick={start}
            style={{
              width: '100%',
              border: 'none',
              cursor: 'pointer',
              padding: '17px',
              borderRadius: 99,
              background: 'var(--gm-forest)',
              color: 'var(--gm-on-forest)',
              fontWeight: 800,
              fontSize: 16.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 9,
            }}
          >
            <GMIcon name="play" size={20} stroke="var(--gm-on-forest)" /> Start {meta.label.toLowerCase()} trip
          </button>
        ) : (
          <button
            onClick={finishTrip}
            disabled={saving}
            style={{
              width: '100%',
              border: 'none',
              cursor: 'pointer',
              padding: '17px',
              borderRadius: 99,
              background: '#FF5B5B',
              color: '#fff',
              fontWeight: 800,
              fontSize: 16.5,
              opacity: saving ? 0.6 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 9,
            }}
          >
            <GMIcon name="pause" size={20} stroke="#fff" sw={2.4} /> {saving ? 'Saving…' : 'Finish & log trip'}
          </button>
        )}
      </div>

      <GMCelebrate data={celebrate} onClose={() => router.push('/dashboard')} />
    </div>
  )
}

function Stat({ big, label, mid }: { big: string; label: string; mid?: boolean }) {
  return (
    <div style={{ padding: '10px 4px', borderRadius: 'var(--gm-r-sm)', background: mid ? 'var(--gm-surface-2)' : 'transparent' }}>
      <div style={{ fontWeight: 800, fontSize: 26, color: 'var(--gm-ink)', letterSpacing: -1, lineHeight: 1 }}>{big}</div>
      <div style={{ fontSize: 12, color: 'var(--gm-muted)', fontWeight: 600, marginTop: 3 }}>{label}</div>
    </div>
  )
}
