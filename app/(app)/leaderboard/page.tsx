'use client'

import { useState, useEffect, useCallback } from 'react'
import { GMIcon, Sprout } from '@/components/gm-icons'
import { GMAvatar, GMSeg } from '@/components/gm-ui'

interface Row {
  user_id: string
  username: string
  avatar_url: string | null
  value: number
  rank: number
}

interface Data {
  top: Row[]
  me: Row | null
}

// stable colour per user id for avatars
const AVATAR_COLORS = ['var(--gm-train)', 'var(--gm-moto)', 'var(--gm-walk)', 'var(--gm-bus)', 'var(--gm-bike)', 'var(--gm-car)']
function colorFor(id: string) {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<'weekly' | 'all'>('weekly')
  const [data, setData] = useState<Data | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/leaderboard?board=co2&scope=global&period=${period}`)
    if (res.ok) setData(await res.json())
    setLoading(false)
  }, [period])

  useEffect(() => {
    load()
  }, [load])

  const fmt = (v: number) => `${v.toFixed(1)} kg`
  const inTop = data?.top.some((r) => r.user_id === data.me?.user_id)
  const podium = data?.top.slice(0, 3) ?? []
  const rest = data?.top.slice(3) ?? []

  // podium display order 2 — 1 — 3
  const order = [podium[1], podium[0], podium[2]]
  const heights = [78, 104, 62]
  const medals = ['#C0C7CE', '#F2C24B', '#D8915B']

  return (
    <div style={{ padding: '60px 16px 110px', animation: 'gm-screen 0.32s ease' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-bricolage), sans-serif', fontWeight: 800, fontSize: 26, color: 'var(--gm-ink)', letterSpacing: -0.8 }}>
            Leaderboard
          </div>
          <div style={{ color: 'var(--gm-muted)', fontSize: 13.5, marginTop: 1 }}>
            {data?.me ? (
              <>You&apos;re <b style={{ color: 'var(--gm-green)' }}>#{data.me.rank}</b> — keep it green 🌍</>
            ) : (
              'Log trips to climb the ranks 🌍'
            )}
          </div>
        </div>

        <GMSeg small options={[{ key: 'weekly', label: 'Weekly' }, { key: 'all', label: 'All-time' }]} value={period} onChange={setPeriod} />

        {loading ? (
          <p style={{ padding: '40px 0', textAlign: 'center', fontSize: 14, color: 'var(--gm-faint)' }}>Loading…</p>
        ) : !data || data.top.length === 0 ? (
          <p style={{ padding: '40px 0', textAlign: 'center', fontSize: 14, color: 'var(--gm-faint)' }}>
            No data yet. Log a trip!
          </p>
        ) : (
          <>
            {/* ── Podium ── */}
            <div
              style={{
                background: 'linear-gradient(160deg, var(--gm-forest-2), var(--gm-forest))',
                borderRadius: 'var(--gm-r-xl)',
                padding: '20px 14px 0',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                gap: 12,
                boxShadow: 'var(--gm-shadow)',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              <div style={{ position: 'absolute', left: '50%', top: 16, transform: 'translateX(-50%)' }}>
                <Sprout size={40} mood="cheer" accent="var(--gm-accent)" />
              </div>
              {order.map((r, idx) => {
                if (!r) return null
                const place = idx === 0 ? 2 : idx === 1 ? 1 : 3
                const you = r.user_id === data.me?.user_id
                return (
                  <div key={r.user_id} style={{ flex: 1, maxWidth: 100, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ position: 'relative', marginBottom: 8, marginTop: idx === 1 ? 30 : 8 }}>
                      <GMAvatar name={r.username} avatarUrl={r.avatar_url} color={colorFor(r.user_id)} size={idx === 1 ? 60 : 48} you={you} />
                      <div
                        style={{
                          position: 'absolute',
                          top: -8,
                          right: -6,
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          background: medals[place - 1],
                          color: '#3A2C0A',
                          fontWeight: 800,
                          fontSize: 12,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '2px solid var(--gm-forest)',
                        }}
                      >
                        {place}
                      </div>
                    </div>
                    <div style={{ color: 'var(--gm-on-forest)', fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {r.username}
                    </div>
                    <div style={{ color: 'var(--gm-accent)', fontWeight: 800, fontSize: 13.5, marginBottom: 8, whiteSpace: 'nowrap' }}>
                      {fmt(r.value)}
                    </div>
                    <div
                      style={{
                        width: '100%',
                        height: heights[idx],
                        borderRadius: '10px 10px 0 0',
                        background: place === 1 ? 'var(--gm-accent)' : 'rgba(255,255,255,0.13)',
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'center',
                        paddingTop: 7,
                        fontFamily: 'var(--font-bricolage), sans-serif',
                        fontWeight: 800,
                        fontSize: 22,
                        color: place === 1 ? 'var(--gm-accent-ink)' : 'var(--gm-on-forest)',
                      }}
                    >
                      {place}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* ── Ranked list ── */}
            {rest.length > 0 && (
              <div
                style={{
                  background: 'var(--gm-surface)',
                  borderRadius: 'var(--gm-r-lg)',
                  boxShadow: 'var(--gm-shadow-sm)',
                  border: '1px solid var(--gm-line-2)',
                  overflow: 'hidden',
                }}
              >
                {rest.map((r, i) => (
                  <RankRow key={r.user_id} r={r} i={i} you={r.user_id === data.me?.user_id} fmt={fmt} />
                ))}
              </div>
            )}

            {/* own rank pinned if outside top */}
            {data.me && !inTop && (
              <div style={{ borderTop: '1px dashed var(--gm-line)', paddingTop: 14 }}>
                <div
                  style={{
                    background: 'var(--gm-surface)',
                    borderRadius: 'var(--gm-r-lg)',
                    boxShadow: 'var(--gm-shadow-sm)',
                    border: '1px solid var(--gm-line-2)',
                    overflow: 'hidden',
                  }}
                >
                  <RankRow r={data.me} i={0} you fmt={fmt} />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function RankRow({
  r,
  i,
  you,
  fmt,
}: {
  r: Row
  i: number
  you: boolean
  fmt: (v: number) => string
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 13,
        padding: '12px 15px',
        borderTop: i ? '1px solid var(--gm-line-2)' : 'none',
        background: you ? 'color-mix(in srgb, var(--gm-accent) 18%, transparent)' : 'transparent',
      }}
    >
      <span
        style={{
          width: 22,
          textAlign: 'center',
          fontWeight: 800,
          fontSize: 15,
          color: you ? 'var(--gm-green)' : 'var(--gm-faint)',
          fontFamily: 'var(--font-bricolage), sans-serif',
        }}
      >
        {r.rank}
      </span>
      <GMAvatar name={r.username} avatarUrl={r.avatar_url} color={colorFor(r.user_id)} size={38} you={you} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--gm-ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {r.username}
        </div>
        <div style={{ fontSize: 12, color: 'var(--gm-muted)' }}>CO₂ saved</div>
      </div>
      <GMIcon name="leaf" size={15} stroke="var(--gm-green)" />
      <div style={{ fontFamily: 'var(--font-bricolage), sans-serif', fontWeight: 800, fontSize: 16, color: 'var(--gm-ink)' }}>
        {fmt(r.value)}
      </div>
    </div>
  )
}
