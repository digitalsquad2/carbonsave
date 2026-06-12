'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { GMIcon } from '@/components/gm-icons'
import { GMCelebrate, type CelebrateData } from '@/components/gm-ui'

interface Reward {
  id: string
  name: string
  description: string | null
  partner: string | null
  points_cost: number
  stock_count: number
}

// pick a glyph + accent colour by simple keyword match on the reward name/partner
function rewardStyle(r: Reward): { icon: 'seed' | 'route' | 'tree' | 'gift' | 'leaf'; color: string } {
  const s = `${r.name} ${r.partner ?? ''}`.toLowerCase()
  if (/coffee|latte|cafe|bean/.test(s)) return { icon: 'seed', color: 'var(--gm-bus)' }
  if (/transit|bus|train|metro/.test(s)) return { icon: 'route', color: 'var(--gm-train)' }
  if (/tree|plant|forest|impact/.test(s)) return { icon: 'tree', color: 'var(--gm-walk)' }
  if (/bike|cycle|velo/.test(s)) return { icon: 'route', color: 'var(--gm-bike)' }
  if (/food|grocer|market|meal/.test(s)) return { icon: 'gift', color: 'var(--gm-bus)' }
  return { icon: 'leaf', color: 'var(--gm-moto)' }
}

export default function RewardsPage() {
  const supabase = createClient()
  const [rewards, setRewards] = useState<Reward[]>([])
  const [balance, setBalance] = useState(0)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Reward | null>(null)
  const [redeeming, setRedeeming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [celebrate, setCelebrate] = useState<CelebrateData | null>(null)

  async function load() {
    setLoading(true)
    const {
      data: { user },
    } = await supabase.auth.getUser()
    const [{ data: rs }, profileRes] = await Promise.all([
      supabase
        .from('rewards')
        .select('id, name, description, partner, points_cost, stock_count')
        .eq('is_active', true)
        .gt('stock_count', 0)
        .order('points_cost'),
      user ? supabase.from('users').select('total_points').eq('id', user.id).single() : Promise.resolve({ data: null }),
    ])
    setRewards(rs ?? [])
    setBalance((profileRes.data as { total_points: number } | null)?.total_points ?? 0)
    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function confirmRedeem() {
    if (!selected) return
    setRedeeming(true)
    setError(null)
    const res = await fetch('/api/rewards/redeem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reward_id: selected.id }),
    })
    setRedeeming(false)
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setError(data.error ?? 'Redemption failed')
      return
    }
    setBalance((b) => b - selected.points_cost)
    const reward = selected
    setSelected(null)
    setCelebrate({
      title: 'Reward unlocked!',
      sub: `${reward.name}${reward.partner ? ` from ${reward.partner}` : ''} — your voucher code is ${data.voucher_code}.`,
      stat: `−${reward.points_cost}`,
      statLabel: 'points spent',
      cta: 'Got it',
    })
    load()
  }

  const featured = rewards[0]
  const grid = rewards.slice(1)
  const nextTier = Math.max(1000, Math.ceil((balance + 1) / 1000) * 1000)

  return (
    <div style={{ padding: '60px 16px 110px', animation: 'gm-screen 0.32s ease' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ fontFamily: 'var(--font-bricolage), sans-serif', fontWeight: 800, fontSize: 26, color: 'var(--gm-ink)', letterSpacing: -0.8 }}>
          Rewards
        </div>

        {/* ── Points balance ── */}
        <div
          style={{
            background: 'linear-gradient(155deg, var(--gm-forest-2), var(--gm-forest))',
            borderRadius: 'var(--gm-r-xl)',
            padding: '20px',
            boxShadow: 'var(--gm-shadow)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', right: -24, top: -24, width: 130, height: 130, borderRadius: '50%', background: 'var(--gm-accent)', opacity: 0.14 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <GMIcon name="coin" size={19} stroke="var(--gm-accent)" />
            <span style={{ color: 'var(--gm-on-forest-mut)', fontSize: 13, fontWeight: 700, letterSpacing: 0.3 }}>YOUR BALANCE</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
            <span style={{ fontFamily: 'var(--font-bricolage), sans-serif', fontWeight: 800, fontSize: 46, color: 'var(--gm-on-forest)', letterSpacing: -1.5, lineHeight: 1 }}>
              {balance.toLocaleString()}
            </span>
            <span style={{ color: 'var(--gm-accent)', fontSize: 17, fontWeight: 800 }}>pts</span>
          </div>
          <div style={{ marginTop: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--gm-on-forest-mut)', marginBottom: 6, fontWeight: 600, gap: 8 }}>
              <span style={{ whiteSpace: 'nowrap' }}>Keep earning</span>
              <span style={{ whiteSpace: 'nowrap' }}>{(nextTier - balance).toLocaleString()} pts to next tier</span>
            </div>
            <div style={{ height: 8, borderRadius: 99, background: 'rgba(255,255,255,0.15)', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(balance / nextTier) * 100}%`, borderRadius: 99, background: 'var(--gm-accent)' }} />
            </div>
          </div>
        </div>

        {loading ? (
          <p style={{ padding: '40px 0', textAlign: 'center', fontSize: 14, color: 'var(--gm-faint)' }}>Loading…</p>
        ) : rewards.length === 0 ? (
          <p style={{ padding: '40px 0', textAlign: 'center', fontSize: 14, color: 'var(--gm-faint)' }}>No rewards available yet.</p>
        ) : (
          <>
            {/* ── Featured ── */}
            <span style={{ fontWeight: 800, fontSize: 14, color: 'var(--gm-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
              ★ Featured
            </span>
            <RewardCard r={featured} balance={balance} onRedeem={setSelected} wide />

            {/* ── Grid ── */}
            {grid.length > 0 && (
              <>
                <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--gm-ink)', marginTop: 2 }}>Redeem points</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 11 }}>
                  {grid.map((r) => (
                    <RewardCard key={r.id} r={r} balance={balance} onRedeem={setSelected} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Confirm modal */}
      {selected && (
        <div
          onClick={() => !redeeming && setSelected(null)}
          style={{ position: 'fixed', inset: 0, zIndex: 70, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: 16, background: 'rgba(8,18,12,0.55)', backdropFilter: 'blur(4px)' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: 360, background: 'var(--gm-surface)', borderRadius: 'var(--gm-r-xl)', padding: 24, animation: 'gm-pop 0.4s cubic-bezier(.2,1.4,.4,1)' }}
          >
            <h2 style={{ fontFamily: 'var(--font-bricolage), sans-serif', fontWeight: 800, fontSize: 20, color: 'var(--gm-ink)' }}>
              Redeem {selected.name}?
            </h2>
            <p style={{ marginTop: 6, fontSize: 14, color: 'var(--gm-muted)' }}>
              This will spend {selected.points_cost.toLocaleString()} points.
            </p>
            {error && <p style={{ marginTop: 12, fontSize: 13.5, color: '#FF5B5B' }}>{error}</p>}
            <div style={{ marginTop: 20, display: 'flex', gap: 12 }}>
              <button
                onClick={() => setSelected(null)}
                style={{ flex: 1, borderRadius: 99, border: '1px solid var(--gm-line)', background: 'var(--gm-surface)', padding: '13px', fontWeight: 700, fontSize: 14, color: 'var(--gm-ink)', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                onClick={confirmRedeem}
                disabled={redeeming}
                style={{ flex: 1, borderRadius: 99, border: 'none', background: 'var(--gm-accent)', color: 'var(--gm-accent-ink)', padding: '13px', fontWeight: 800, fontSize: 14, cursor: 'pointer', opacity: redeeming ? 0.6 : 1 }}
              >
                {redeeming ? 'Redeeming…' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      <GMCelebrate data={celebrate} onClose={() => setCelebrate(null)} />
    </div>
  )
}

function RewardCard({
  r,
  balance,
  onRedeem,
  wide,
}: {
  r: Reward
  balance: number
  onRedeem: (r: Reward) => void
  wide?: boolean
}) {
  const afford = balance >= r.points_cost
  const { icon, color } = rewardStyle(r)
  const btn: React.CSSProperties = {
    border: 'none',
    cursor: afford ? 'pointer' : 'default',
    padding: '10px 14px',
    borderRadius: 99,
    background: afford ? 'var(--gm-accent)' : 'var(--gm-surface-2)',
    color: afford ? 'var(--gm-accent-ink)' : 'var(--gm-faint)',
    fontWeight: 800,
    fontSize: 13.5,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    flexShrink: 0,
  }

  if (wide) {
    return (
      <div
        style={{
          background: 'var(--gm-surface)',
          borderRadius: 'var(--gm-r-lg)',
          padding: 14,
          display: 'flex',
          gap: 14,
          alignItems: 'center',
          boxShadow: 'var(--gm-shadow-sm)',
          border: '1px solid var(--gm-line-2)',
        }}
      >
        <div style={{ width: 70, height: 70, borderRadius: 'var(--gm-r-md)', background: `color-mix(in srgb, ${color} 13%, transparent)`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <GMIcon name={icon} size={32} stroke={color} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          {r.partner && <div style={{ fontSize: 12, color, fontWeight: 800 }}>{r.partner}</div>}
          <div style={{ fontWeight: 700, fontSize: 15.5, color: 'var(--gm-ink)', lineHeight: 1.2 }}>{r.name}</div>
          {r.description && <div style={{ fontSize: 12, color: 'var(--gm-muted)', marginTop: 3 }}>{r.description}</div>}
        </div>
        <button onClick={() => afford && onRedeem(r)} style={btn}>
          <GMIcon name="coin" size={15} stroke={afford ? 'var(--gm-accent-ink)' : 'var(--gm-faint)'} /> {r.points_cost}
        </button>
      </div>
    )
  }

  return (
    <div
      style={{
        background: 'var(--gm-surface)',
        borderRadius: 'var(--gm-r-lg)',
        padding: 13,
        boxShadow: 'var(--gm-shadow-sm)',
        border: '1px solid var(--gm-line-2)',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ width: 48, height: 48, borderRadius: 'var(--gm-r-md)', background: `color-mix(in srgb, ${color} 13%, transparent)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <GMIcon name={icon} size={28} stroke={color} />
        </div>
      </div>
      <div>
        {r.partner && <div style={{ fontSize: 11.5, color, fontWeight: 800 }}>{r.partner}</div>}
        <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--gm-ink)', lineHeight: 1.25, minHeight: 34 }}>{r.name}</div>
      </div>
      <button onClick={() => afford && onRedeem(r)} style={{ ...btn, width: '100%', justifyContent: 'center' }}>
        <GMIcon name="coin" size={15} stroke={afford ? 'var(--gm-accent-ink)' : 'var(--gm-faint)'} /> {r.points_cost}
      </button>
    </div>
  )
}
