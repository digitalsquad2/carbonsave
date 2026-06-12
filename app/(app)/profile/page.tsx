'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { GMIcon, Sprout } from '@/components/gm-icons'
import { GMAvatar } from '@/components/gm-ui'

interface Profile {
  username: string
  avatar_url: string | null
  created_at: string
  total_points: number
  total_co2_saved_kg: number
  streak_days: number
}

const KG_PER_TREE_YEAR = 21.77
const KG_PER_PHONE_CHARGE = 0.005

interface Voucher {
  id: string
  voucher_code: string
  status: string
  redeemed_at: string
  reward_name: string
}

export default function ProfilePage() {
  const router = useRouter()
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [tripCount, setTripCount] = useState(0)
  const [vouchers, setVouchers] = useState<Voucher[]>([])
  const [counts, setCounts] = useState({ followers: 0, following: 0, pointsSpent: 0 })
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    setDark(typeof window !== 'undefined' && localStorage.getItem('gm-dark') === '1')
  }, [])

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      const [{ data: p }, tripsRes, followers, following, spent, redemptionsRes] = await Promise.all([
        supabase
          .from('users')
          .select('username, avatar_url, created_at, total_points, total_co2_saved_kg, streak_days')
          .eq('id', user.id)
          .single(),
        supabase.from('trips').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', user.id),
        supabase.from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', user.id),
        supabase.from('points_ledger').select('amount').eq('user_id', user.id).eq('type', 'redeem'),
        supabase
          .from('redemptions')
          .select('id, voucher_code, status, redeemed_at, rewards(name)')
          .eq('user_id', user.id)
          .order('redeemed_at', { ascending: false }),
      ])
      setProfile(p)
      setTripCount(tripsRes.count ?? 0)
      const mappedVouchers: Voucher[] = ((redemptionsRes.data ?? []) as unknown as {
        id: string
        voucher_code: string
        status: string
        redeemed_at: string
        rewards: { name: string } | null
      }[]).map((v) => ({
        id: v.id,
        voucher_code: v.voucher_code,
        status: v.status,
        redeemed_at: v.redeemed_at,
        reward_name: v.rewards?.name ?? 'Reward',
      }))
      setVouchers(mappedVouchers)
      const pointsSpent = (spent.data ?? []).reduce((s, r) => s + Math.abs(r.amount), 0)
      setCounts({ followers: followers.count ?? 0, following: following.count ?? 0, pointsSpent })
      setLoading(false)
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function toggleDark() {
    const next = !dark
    setDark(next)
    localStorage.setItem('gm-dark', next ? '1' : '0')
    window.dispatchEvent(new Event('gm-dark-change'))
  }

  async function exportData() {
    setBusy(true)
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return
    const [{ data: allTrips }, { data: redemptions }] = await Promise.all([
      supabase.from('trips').select('*').eq('user_id', user.id),
      supabase.from('redemptions').select('*').eq('user_id', user.id),
    ])
    const blob = new Blob([JSON.stringify({ profile, trips: allTrips, redemptions }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'my-green-mobility-data.json'
    a.click()
    URL.revokeObjectURL(url)
    setBusy(false)
  }

  async function deleteAccount() {
    if (!confirm('Delete your account and all data? This cannot be undone.')) return
    setBusy(true)
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) {
      await supabase.from('users').delete().eq('id', user.id)
      await supabase.auth.signOut()
    }
    router.push('/login')
  }

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  if (loading || !profile) {
    return <p style={{ padding: '80px 0', textAlign: 'center', fontSize: 14, color: 'var(--gm-faint)' }}>Loading…</p>
  }

  const co2 = Number(profile.total_co2_saved_kg)
  const trees = co2 / KG_PER_TREE_YEAR
  const phones = Math.round(co2 / KG_PER_PHONE_CHARGE)

  return (
    <div style={{ padding: '60px 16px 110px', animation: 'gm-screen 0.32s ease' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* ── Identity ── */}
        <div
          style={{
            background: 'linear-gradient(160deg, var(--gm-forest-2), var(--gm-forest))',
            borderRadius: 'var(--gm-r-xl)',
            padding: '22px 20px 20px',
            boxShadow: 'var(--gm-shadow)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', right: -20, top: -30, opacity: 0.9 }}>
            <Sprout size={96} mood="happy" accent="var(--gm-accent)" />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <GMAvatar name={profile.username} avatarUrl={profile.avatar_url} color="var(--gm-walk)" size={62} ring />
            <div>
              <div style={{ fontFamily: 'var(--font-bricolage), sans-serif', fontWeight: 800, fontSize: 23, color: 'var(--gm-on-forest)', letterSpacing: -0.5 }}>
                {profile.username}
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 4, background: 'var(--gm-accent)', color: 'var(--gm-accent-ink)', padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 800 }}>
                <GMIcon name="bolt" size={13} stroke="var(--gm-accent-ink)" /> {profile.total_points.toLocaleString()} pts
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', marginTop: 18, background: 'rgba(255,255,255,0.08)', borderRadius: 'var(--gm-r-md)', padding: '14px 6px' }}>
            <HeroStat value={`${co2.toFixed(0)} kg`} label="CO₂ saved" />
            <Div />
            <HeroStat value={trees.toFixed(1)} label="trees worth" />
            <Div />
            <HeroStat value={String(tripCount)} label="green trips" />
          </div>
        </div>

        {/* ── Lifetime impact ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 13, background: 'var(--gm-surface)', borderRadius: 'var(--gm-r-lg)', padding: 15, boxShadow: 'var(--gm-shadow-sm)', border: '1px solid var(--gm-line-2)' }}>
          <div style={{ width: 46, height: 46, borderRadius: 14, background: 'color-mix(in srgb, var(--gm-green) 13%, transparent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <GMIcon name="tree" size={26} stroke="var(--gm-green)" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13.5, color: 'var(--gm-ink)', lineHeight: 1.4 }}>
              You&apos;ve avoided <b style={{ color: 'var(--gm-green)' }}>{co2.toFixed(1)} kg</b> of CO₂ — like charging <b>{phones.toLocaleString()}</b> phones.
            </div>
          </div>
        </div>

        {/* ── My vouchers ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 800, fontSize: 16, color: 'var(--gm-ink)' }}>My vouchers</span>
          <span style={{ fontSize: 13, color: 'var(--gm-muted)', fontWeight: 700 }}>{vouchers.length} claimed</span>
        </div>
        {vouchers.length === 0 ? (
          <div style={{ background: 'var(--gm-surface)', borderRadius: 'var(--gm-r-lg)', padding: '20px 16px', textAlign: 'center', boxShadow: 'var(--gm-shadow-sm)', border: '1px dashed var(--gm-line)' }}>
            <GMIcon name="gift" size={26} stroke="var(--gm-faint)" />
            <div style={{ fontSize: 13.5, color: 'var(--gm-muted)', marginTop: 8 }}>
              No vouchers yet — redeem points in Rewards to claim coupons.
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {vouchers.map((v) => (
              <VoucherCard key={v.id} v={v} />
            ))}
          </div>
        )}

        {/* ── Settings ── */}
        <div style={{ background: 'var(--gm-surface)', borderRadius: 'var(--gm-r-lg)', boxShadow: 'var(--gm-shadow-sm)', border: '1px solid var(--gm-line-2)', overflow: 'hidden', marginTop: 2 }}>
          <SettingRow icon="moon" tint="var(--gm-train)" label="Dark mode" toggle value={dark} onToggle={toggleDark} />
          <SettingRow icon="users" tint="var(--gm-moto)" label="Followers" detail={`${counts.followers} · ${counts.following} following`} />
          <SettingRow icon="coin" tint="var(--gm-bus)" label="Points spent" detail={counts.pointsSpent.toLocaleString()} last />
        </div>

        {/* ── Account actions ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
          <button onClick={exportData} disabled={busy} style={ghostBtn}>
            Export my data
          </button>
          <button onClick={signOut} style={ghostBtn}>
            Sign out
          </button>
          <button onClick={deleteAccount} disabled={busy} style={{ ...ghostBtn, color: '#FF5B5B', borderColor: 'transparent' }}>
            Delete account
          </button>
        </div>

        <div style={{ textAlign: 'center', color: 'var(--gm-faint)', fontSize: 12, padding: '4px 0 8px' }}>
          Joined {new Date(profile.created_at).toLocaleDateString()} · Green Mobility
        </div>
      </div>
    </div>
  )
}

const ghostBtn: React.CSSProperties = {
  width: '100%',
  borderRadius: 99,
  border: '1px solid var(--gm-line)',
  background: 'var(--gm-surface)',
  padding: '13px',
  fontWeight: 700,
  fontSize: 14,
  color: 'var(--gm-ink)',
  cursor: 'pointer',
}

function HeroStat({ value, label }: { value: string; label: string }) {
  return (
    <div style={{ flex: 1, textAlign: 'center' }}>
      <div style={{ fontFamily: 'var(--font-bricolage), sans-serif', fontWeight: 800, fontSize: 21, color: 'var(--gm-on-forest)', letterSpacing: -0.5, lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: 'var(--gm-on-forest-mut)', fontWeight: 600, marginTop: 4 }}>{label}</div>
    </div>
  )
}

function VoucherCard({ v }: { v: Voucher }) {
  const [copied, setCopied] = useState(false)
  const used = v.status === 'used' || v.status === 'expired'

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(v.voucher_code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 13, background: 'var(--gm-surface)', borderRadius: 'var(--gm-r-lg)', padding: 14, boxShadow: 'var(--gm-shadow-sm)', border: '1px solid var(--gm-line-2)' }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: 'color-mix(in srgb, var(--gm-accent) 14%, transparent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <GMIcon name="gift" size={22} stroke="var(--gm-accent)" />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--gm-ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {v.reward_name}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 3 }}>
          <span style={{ fontFamily: 'var(--font-bricolage), monospace', fontWeight: 800, fontSize: 13, color: used ? 'var(--gm-faint)' : 'var(--gm-green)', letterSpacing: 0.5, textDecoration: used ? 'line-through' : 'none' }}>
            {v.voucher_code}
          </span>
          {used && <span style={{ fontSize: 11, color: 'var(--gm-faint)', fontWeight: 700, textTransform: 'capitalize' }}>· {v.status}</span>}
        </div>
      </div>
      <button
        onClick={copyCode}
        style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 5, border: '1px solid var(--gm-line)', background: 'var(--gm-surface)', borderRadius: 99, padding: '8px 13px', cursor: 'pointer', fontWeight: 700, fontSize: 12.5, color: copied ? 'var(--gm-green)' : 'var(--gm-ink)' }}
      >
        <GMIcon name={copied ? 'check' : 'share'} size={14} stroke={copied ? 'var(--gm-green)' : 'var(--gm-muted)'} />
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  )
}

function Div() {
  return <div style={{ width: 1, background: 'rgba(255,255,255,0.14)', margin: '2px 0' }} />
}

function SettingRow({
  icon,
  tint,
  label,
  detail,
  toggle,
  value,
  onToggle,
  last,
}: {
  icon: 'moon' | 'users' | 'coin'
  tint: string
  label: string
  detail?: string
  toggle?: boolean
  value?: boolean
  onToggle?: () => void
  last?: boolean
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '13px 15px', borderBottom: last ? 'none' : '1px solid var(--gm-line-2)' }}>
      <div style={{ width: 34, height: 34, borderRadius: 10, background: `color-mix(in srgb, ${tint} 13%, transparent)`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <GMIcon name={icon} size={19} stroke={tint} />
      </div>
      <span style={{ flex: 1, fontWeight: 600, fontSize: 14.5, color: 'var(--gm-ink)' }}>{label}</span>
      {toggle ? (
        <button
          onClick={onToggle}
          style={{
            width: 46,
            height: 28,
            borderRadius: 99,
            border: 'none',
            cursor: 'pointer',
            padding: 3,
            background: value ? 'var(--gm-green)' : 'var(--gm-line)',
            display: 'flex',
            justifyContent: value ? 'flex-end' : 'flex-start',
            transition: 'all 0.2s',
          }}
        >
          <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} />
        </button>
      ) : (
        detail && <span style={{ fontSize: 13.5, color: 'var(--gm-muted)', fontWeight: 600 }}>{detail}</span>
      )}
    </div>
  )
}
