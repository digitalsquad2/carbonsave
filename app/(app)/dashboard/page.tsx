import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { co2Equivalence } from '@/lib/equivalences'
import { GMIcon, Sprout, ModeGlyph } from '@/components/gm-icons'
import { GMAvatar, GMRing } from '@/components/gm-ui'
import { MODE_META } from '@/components/gm-modes'
import type { Mode } from '@/lib/carbon'

const WEEKLY_GOAL_KG = 16
const KG_PER_TREE_YEAR = 21.77

const card: React.CSSProperties = {
  background: 'var(--gm-surface)',
  borderRadius: 'var(--gm-r-xl)',
  boxShadow: 'var(--gm-shadow-sm)',
  border: '1px solid var(--gm-line-2)',
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isGuest = !user

  // Guest preview: sample profile + empty trips, with a sign-up banner.
  let profile = isGuest
    ? {
        username: 'Guest',
        avatar_url: null as string | null,
        total_points: 0,
        total_co2_saved_kg: 0,
        streak_days: 0,
      }
    : null

  if (user) {
    const { data } = await supabase
      .from('users')
      .select('username, avatar_url, total_points, total_co2_saved_kg, streak_days')
      .eq('id', user.id)
      .maybeSingle()
    if (!data) redirect('/onboarding')
    profile = data
  }

  // weekTrips only for real users; guests see an empty week.
  const { data: weekTripsData } = user
    ? await (async () => {
        const weekStart = new Date()
        const day = (weekStart.getDay() + 6) % 7 // 0 = Monday
        weekStart.setDate(weekStart.getDate() - day)
        weekStart.setHours(0, 0, 0, 0)
        return supabase
          .from('trips')
          .select('transport_mode, distance_km, co2_saved_kg, created_at')
          .eq('user_id', user.id)
          .eq('status', 'verified')
          .gte('created_at', weekStart.toISOString())
      })()
    : { data: null }

  const weekTrips = weekTripsData

  const trips = weekTrips ?? []
  const weekCo2 = trips.reduce((s, t) => s + Number(t.co2_saved_kg), 0)
  const weekKm = trips.reduce((s, t) => s + Number(t.distance_km), 0)

  // CO₂ saved per weekday, with the dominant mode for colouring the bar.
  const dayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  const fullDay = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const todayIdx = (new Date().getDay() + 6) % 7
  const byDay = dayLabels.map((d, i) => ({ d, save: 0, mode: 'walk' as Mode, today: i === todayIdx }))
  const modeSaveByDay: Record<number, Partial<Record<Mode, number>>> = {}
  for (const t of trips) {
    const idx = (new Date(t.created_at).getDay() + 6) % 7
    byDay[idx].save += Number(t.co2_saved_kg)
    modeSaveByDay[idx] = modeSaveByDay[idx] ?? {}
    const m = t.transport_mode as Mode
    modeSaveByDay[idx][m] = (modeSaveByDay[idx][m] ?? 0) + Number(t.co2_saved_kg)
  }
  for (let i = 0; i < 7; i++) {
    const modes = modeSaveByDay[i]
    if (modes) {
      byDay[i].mode = (Object.entries(modes).sort((a, b) => b[1]! - a[1]!)[0]?.[0] as Mode) ?? 'walk'
    }
  }
  const maxSave = Math.max(...byDay.map((d) => d.save), 0.001)

  // Recent trips for the bottom list (real users only)
  const { data: recent } = user
    ? await supabase
        .from('trips')
        .select('id, transport_mode, distance_km, co2_saved_kg, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(2)
    : { data: null }

  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="px-4" style={{ padding: '60px 16px 110px', animation: 'gm-screen 0.32s ease' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* ── Header ── */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', paddingTop: 6 }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ color: 'var(--gm-muted)', fontSize: 14, fontWeight: 600 }}>{dateLabel}</div>
            <div
              style={{
                fontWeight: 800,
                fontSize: 28,
                color: 'var(--gm-ink)',
                letterSpacing: -0.8,
                lineHeight: 1.15,
                marginTop: 4,
              }}
            >
              Hi, {profile!.username} 🌱
            </div>
          </div>
          {isGuest ? (
            <Link
              href="/login"
              style={{
                flexShrink: 0,
                padding: '9px 16px',
                borderRadius: 99,
                background: 'var(--gm-forest)',
                color: 'var(--gm-on-forest)',
                fontWeight: 800,
                fontSize: 13.5,
                whiteSpace: 'nowrap',
              }}
            >
              Log in
            </Link>
          ) : (
            <GMAvatar name={profile!.username} avatarUrl={profile!.avatar_url} color="var(--gm-walk)" size={44} />
          )}
        </div>

        {/* ── Guest sign-up banner ── */}
        {isGuest && (
          <Link
            href="/register"
            style={{
              ...card,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '14px 16px',
              borderColor: 'var(--gm-accent)',
            }}
          >
            <Sprout size={40} mood="happy" accent="var(--gm-accent)" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--gm-ink)', letterSpacing: -0.3 }}>
                You&apos;re browsing as a guest
              </div>
              <div style={{ fontSize: 13, color: 'var(--gm-muted)', marginTop: 1 }}>
                Sign up to log trips, earn points & redeem rewards.
              </div>
            </div>
            <GMIcon name="trip" size={20} stroke="var(--gm-green)" />
          </Link>
        )}

        {/* ── Hero CO₂ card ── */}
        <div
          style={{
            background: 'linear-gradient(160deg, var(--gm-forest-2), var(--gm-forest))',
            borderRadius: 'var(--gm-r-xl)',
            padding: '24px 24px 22px',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: 'var(--gm-shadow)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              right: -40,
              top: -40,
              width: 180,
              height: 180,
              borderRadius: '50%',
              background: 'var(--gm-accent)',
              opacity: 0.1,
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ color: 'var(--gm-on-forest-mut)', fontSize: 13.5, fontWeight: 600 }}>
                CO₂ saved this week
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 8 }}>
                <span
                  style={{
                    fontWeight: 800,
                    fontSize: 54,
                    lineHeight: 0.9,
                    color: 'var(--gm-on-forest)',
                    letterSpacing: -1.8,
                  }}
                >
                  {weekCo2.toFixed(1)}
                </span>
                <span style={{ color: 'var(--gm-on-forest)', fontSize: 19, fontWeight: 700, opacity: 0.75 }}>kg</span>
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  marginTop: 14,
                  background: 'rgba(255,255,255,0.12)',
                  padding: '6px 12px',
                  borderRadius: 99,
                }}
              >
                <GMIcon name="tree" size={15} stroke="var(--gm-accent)" />
                <span style={{ color: 'var(--gm-on-forest)', fontSize: 12.5, fontWeight: 700 }}>
                  ≈ {(weekCo2 / KG_PER_TREE_YEAR).toFixed(2)} trees grown
                </span>
              </div>
            </div>
            <GMRing size={104} stroke={10} pct={weekCo2 / WEEKLY_GOAL_KG} color="var(--gm-accent)" track="rgba(255,255,255,0.14)">
              <span style={{ fontWeight: 800, fontSize: 23, color: 'var(--gm-on-forest)', letterSpacing: -0.5 }}>
                {Math.round((weekCo2 / WEEKLY_GOAL_KG) * 100)}%
              </span>
              <span style={{ color: 'var(--gm-on-forest-mut)', fontSize: 10.5, fontWeight: 600, marginTop: 1 }}>
                weekly goal
              </span>
            </GMRing>
          </div>
        </div>

        {/* ── Start a trip ── */}
        <Link
          href="/trip"
          style={{
            cursor: 'pointer',
            padding: '6px 8px 6px 24px',
            borderRadius: 99,
            background: 'var(--gm-accent)',
            color: 'var(--gm-accent-ink)',
            boxShadow: '0 10px 26px -8px var(--gm-accent-glow)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            minHeight: 64,
          }}
        >
          <span style={{ fontWeight: 800, fontSize: 17, letterSpacing: -0.3, whiteSpace: 'nowrap' }}>Start a trip</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ marginBottom: -6 }}>
              <Sprout size={52} mood="happy" accent="var(--gm-accent)" />
            </span>
            <span
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: 'var(--gm-accent-ink)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <GMIcon name="trip" size={22} stroke="var(--gm-accent)" />
            </span>
          </div>
        </Link>

        {/* ── Consolidated stats ── */}
        <div style={{ ...card, display: 'flex', alignItems: 'stretch', padding: '18px 6px' }}>
          <BigStat icon="flame" tint="var(--gm-flame)" value={String(profile!.streak_days)} label="day streak" />
          <VDiv />
          <BigStat icon="route" tint="var(--gm-bike)" value={weekKm.toFixed(0)} label="km green" />
          <VDiv />
          <BigStat icon="coin" tint="var(--gm-bus)" value={String(profile!.total_points)} label="points" />
        </div>

        {/* ── Weekly chart ── */}
        {(() => {
          const bestIdx = byDay.reduce((best, d, i) => (d.save > byDay[best].save ? i : best), 0)
          const hasData = byDay[bestIdx].save > 0
          const activeDays = byDay.filter((d) => d.save > 0).length
          const avg = weekCo2 / 7
          return (
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '0 4px 12px' }}>
                <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--gm-ink)', letterSpacing: -0.4 }}>This week</span>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--gm-muted)' }}>
                  {activeDays}/7 green days
                </span>
              </div>
              <div style={{ ...card, padding: '18px 16px 14px', position: 'relative', overflow: 'hidden' }}>
                {/* soft glow behind the chart */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'radial-gradient(120% 80% at 50% 120%, color-mix(in srgb, var(--gm-accent) 12%, transparent), transparent 70%)',
                    pointerEvents: 'none',
                  }}
                />
                {/* total + best-day summary row */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, position: 'relative' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 5 }}>
                      <span style={{ fontWeight: 800, fontSize: 26, color: 'var(--gm-ink)', letterSpacing: -1 }}>
                        {weekCo2.toFixed(1)}
                      </span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--gm-muted)' }}>kg saved</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--gm-faint)', fontWeight: 600, marginTop: 1 }}>
                      avg {avg.toFixed(2)} kg/day
                    </div>
                  </div>
                  {hasData && (
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        background: 'color-mix(in srgb, var(--gm-accent) 14%, transparent)',
                        padding: '6px 12px',
                        borderRadius: 99,
                      }}
                    >
                      <GMIcon name="flame" size={14} stroke="var(--gm-green)" />
                      <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--gm-green)' }}>
                        Best: {fullDay[bestIdx]} · {byDay[bestIdx].save.toFixed(1)}kg
                      </span>
                    </div>
                  )}
                </div>

                {/* bars */}
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: 130, gap: 7, position: 'relative' }}>
                  {byDay.map((d, i) => {
                    const h = 26 + (d.save / maxSave) * 86
                    const meta = MODE_META[d.mode] ?? MODE_META.walk
                    const mc = meta.color
                    const empty = d.save === 0
                    const isPeak = i === bestIdx && hasData
                    return (
                      <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, minWidth: 0 }}>
                        {/* value label */}
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 800,
                            color: empty ? 'transparent' : d.today ? 'var(--gm-green)' : 'var(--gm-muted)',
                            lineHeight: 1,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {empty ? '·' : d.save.toFixed(1)}
                        </span>
                        {/* bar */}
                        <div style={{ width: '100%', maxWidth: 32, height: h, position: 'relative' }}>
                          <div
                            style={{
                              position: 'absolute',
                              inset: 0,
                              borderRadius: 11,
                              background: empty
                                ? 'var(--gm-line-2)'
                                : d.today
                                ? 'linear-gradient(180deg, var(--gm-accent), color-mix(in srgb, var(--gm-accent) 70%, #000 8%))'
                                : `linear-gradient(180deg, ${mc}, color-mix(in srgb, ${mc} 62%, transparent))`,
                              opacity: empty ? 0.5 : 1,
                              boxShadow: empty
                                ? 'none'
                                : d.today
                                ? '0 6px 16px -4px var(--gm-accent-glow)'
                                : `0 5px 14px -6px ${mc}`,
                              animation: `gm-grow 0.75s ${i * 0.06}s cubic-bezier(.34,1.3,.5,1) both`,
                              transformOrigin: 'bottom',
                            }}
                          />
                          {/* peak crown */}
                          {isPeak && (
                            <div
                              style={{
                                position: 'absolute',
                                top: -7,
                                left: '50%',
                                transform: 'translateX(-50%)',
                                width: 6,
                                height: 6,
                                borderRadius: '50%',
                                background: 'var(--gm-green)',
                                boxShadow: '0 0 0 3px color-mix(in srgb, var(--gm-green) 22%, transparent)',
                              }}
                            />
                          )}
                        </div>
                        {/* day label */}
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: d.today ? 800 : 600,
                            color: d.today ? 'var(--gm-green)' : 'var(--gm-faint)',
                          }}
                        >
                          {d.d}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )
        })()}

        {/* ── Recent trips ── */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px 12px' }}>
            <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--gm-ink)', letterSpacing: -0.4 }}>Recent trips</span>
            <Link href="/profile" style={{ fontSize: 13.5, color: 'var(--gm-green)', fontWeight: 700 }}>
              See all
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(recent ?? []).length === 0 ? (
              <div style={{ ...card, padding: '20px 16px', textAlign: 'center', color: 'var(--gm-muted)', fontSize: 14 }}>
                No trips yet — start your first green ride!
              </div>
            ) : (
              (recent ?? []).map((tr) => {
                const meta = MODE_META[tr.transport_mode as Mode] ?? MODE_META.walk
                return (
                  <div
                    key={tr.id}
                    style={{ ...card, display: 'flex', alignItems: 'center', gap: 14, padding: '15px 16px' }}
                  >
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 'var(--gm-r-md)',
                        background: meta.color.replace('var(--gm-', 'color-mix(in srgb, var(--gm-').replace(')', ') 13%, transparent)'),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <ModeGlyph mode={meta.glyph} size={26} stroke={meta.color} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: 15,
                          color: 'var(--gm-ink)',
                          textTransform: 'capitalize',
                        }}
                      >
                        {meta.label} trip
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--gm-muted)', marginTop: 2 }}>
                        {Number(tr.distance_km).toFixed(1)} km · {new Date(tr.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--gm-green)' }}>
                        −{Number(tr.co2_saved_kg).toFixed(2)}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--gm-faint)', fontWeight: 600 }}>kg CO₂</div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
          <p style={{ marginTop: 12, fontSize: 12, color: 'var(--gm-faint)', textAlign: 'center' }}>
            {co2Equivalence(Number(profile!.total_co2_saved_kg))} · {Number(profile!.total_co2_saved_kg).toFixed(1)} kg lifetime
          </p>
        </div>
      </div>
    </div>
  )
}

function BigStat({ icon, tint, value, label }: { icon: 'flame' | 'route' | 'coin'; tint: string; value: string; label: string }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, padding: '2px 4px' }}>
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 12,
          background: `color-mix(in srgb, ${tint} 13%, transparent)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <GMIcon name={icon} size={20} stroke={tint} />
      </div>
      <div style={{ fontWeight: 800, fontSize: 23, color: 'var(--gm-ink)', letterSpacing: -0.6, lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: 12, color: 'var(--gm-muted)', fontWeight: 600 }}>{label}</div>
    </div>
  )
}

function VDiv() {
  return <div style={{ width: 1, background: 'var(--gm-line-2)', margin: '4px 0' }} />
}
