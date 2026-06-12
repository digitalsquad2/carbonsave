// Green Mobility shared primitives — ported from the design handoff.
'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import { Sprout } from './gm-icons'

export { MODE_META } from './gm-modes'

// Avatar — initials in a coloured disc, with optional ring + "YOU" badge.
export function GMAvatar({
  name,
  avatarUrl,
  color = 'var(--gm-green)',
  size = 40,
  ring = false,
  you = false,
}: {
  name?: string
  avatarUrl?: string | null
  color?: string
  size?: number
  ring?: boolean
  you?: boolean
}) {
  const initials = name ? name[0]?.toUpperCase() : '?'
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        flexShrink: 0,
        background: color,
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 800,
        fontSize: size * 0.4,
        letterSpacing: -0.5,
        overflow: 'hidden',
        boxShadow: ring
          ? '0 0 0 3px var(--gm-surface), 0 0 0 5px ' + color
          : 'inset 0 -2px 4px rgba(0,0,0,0.18)',
        position: 'relative',
      }}
    >
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatarUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        initials
      )}
      {you && (
        <span
          style={{
            position: 'absolute',
            bottom: -3,
            right: -3,
            fontSize: size * 0.22,
            background: 'var(--gm-accent)',
            color: 'var(--gm-accent-ink)',
            borderRadius: 99,
            padding: '1px 5px',
            fontWeight: 800,
            border: '2px solid var(--gm-surface)',
          }}
        >
          YOU
        </span>
      )}
    </div>
  )
}

// Progress ring.
export function GMRing({
  size = 88,
  stroke = 9,
  pct = 0.6,
  color = 'var(--gm-accent)',
  track = 'rgba(255,255,255,0.18)',
  children,
}: {
  size?: number
  stroke?: number
  pct?: number
  color?: string
  track?: string
  children?: ReactNode
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(0, Math.min(1, pct)))}
          style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(.4,1.3,.5,1)' }}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
        }}
      >
        {children}
      </div>
    </div>
  )
}

// Segmented control.
export function GMSeg<T extends string>({
  options,
  value,
  onChange,
  small = false,
}: {
  options: { key: T; label: string }[]
  value: T
  onChange: (v: T) => void
  small?: boolean
}) {
  return (
    <div
      style={{
        display: 'flex',
        background: 'var(--gm-surface-2)',
        borderRadius: 99,
        padding: 4,
        gap: 2,
        position: 'relative',
      }}
    >
      {options.map((o) => {
        const active = o.key === value
        return (
          <button
            key={o.key}
            onClick={() => onChange(o.key)}
            style={{
              flex: 1,
              border: 'none',
              cursor: 'pointer',
              padding: small ? '7px 10px' : '9px 12px',
              borderRadius: 99,
              background: active ? 'var(--gm-forest)' : 'transparent',
              color: active ? 'var(--gm-on-forest)' : 'var(--gm-muted)',
              fontWeight: 700,
              fontSize: small ? 12.5 : 13.5,
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
            }}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

// Confetti burst — deterministic seed so SSR/CSR match.
export function GMConfetti({ run, count = 40 }: { run: boolean; count?: number }) {
  const palette = ['#C6F24E', '#2FB573', '#FF8159', '#5B8DEF', '#F2A93B', '#13B2BC']
  const [bits] = useState(() =>
    Array.from({ length: count }, (_, i) => {
      // pseudo-random but stable per index (avoids hydration mismatch)
      const rnd = (n: number) => {
        const x = Math.sin(i * 99.13 + n * 7.7) * 43758.5453
        return x - Math.floor(x)
      }
      return {
        id: i,
        x: 50 + (rnd(1) - 0.5) * 12,
        dx: (rnd(2) - 0.5) * 220,
        dy: -120 - rnd(3) * 240,
        rot: rnd(4) * 720 - 360,
        delay: rnd(5) * 0.15,
        dur: 1 + rnd(6) * 0.8,
        size: 7 + rnd(7) * 7,
        color: palette[i % 6],
        round: rnd(8) > 0.5,
      }
    })
  )
  if (!run) return null
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 5 }}>
      {bits.map((b) => (
        <span
          key={b.id}
          style={{
            position: 'absolute',
            left: b.x + '%',
            top: '52%',
            width: b.size,
            height: b.size * (b.round ? 1 : 0.5),
            background: b.color,
            borderRadius: b.round ? '50%' : 2,
            animation: `gm-confetti ${b.dur}s ${b.delay}s cubic-bezier(.2,.6,.4,1) forwards`,
            ['--dx' as string]: b.dx + 'px',
            ['--dy' as string]: b.dy + 'px',
            ['--rot' as string]: b.rot + 'deg',
          } as CSSProperties}
        />
      ))}
    </div>
  )
}

export interface CelebrateData {
  title: string
  sub: string
  stat?: string
  statLabel?: string
  cta?: string
}

// Full-screen celebration overlay.
export function GMCelebrate({ data, onClose }: { data: CelebrateData | null; onClose: () => void }) {
  if (!data) return null
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 28,
        background: 'rgba(8,18,12,0.55)',
        backdropFilter: 'blur(4px)',
      }}
    >
      <GMConfetti run count={54} />
      <div
        style={{
          background: 'var(--gm-surface)',
          borderRadius: 'var(--gm-r-xl)',
          padding: '34px 26px 28px',
          textAlign: 'center',
          width: '100%',
          maxWidth: 320,
          boxShadow: '0 30px 70px -20px rgba(0,0,0,0.5)',
          animation: 'gm-pop 0.5s cubic-bezier(.2,1.4,.4,1)',
          position: 'relative',
          zIndex: 6,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ animation: 'gm-bob 2.4s ease-in-out infinite' }}>
          <Sprout size={104} mood="cheer" accent="var(--gm-accent)" style={{ margin: '0 auto' }} />
        </div>
        <div
          style={{
            fontFamily: 'var(--font-bricolage), sans-serif',
            fontWeight: 800,
            fontSize: 24,
            color: 'var(--gm-ink)',
            marginTop: 6,
            letterSpacing: -0.5,
          }}
        >
          {data.title}
        </div>
        <div style={{ color: 'var(--gm-muted)', fontSize: 14.5, marginTop: 6, lineHeight: 1.5 }}>{data.sub}</div>
        {data.stat && (
          <div
            style={{
              marginTop: 18,
              padding: '14px 18px',
              borderRadius: 'var(--gm-r-md)',
              background: 'var(--gm-forest)',
              color: 'var(--gm-on-forest)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
            }}
          >
            <span style={{ fontFamily: 'var(--font-bricolage), sans-serif', fontWeight: 800, fontSize: 30 }}>
              {data.stat}
            </span>
            <span style={{ fontSize: 13, opacity: 0.75, textAlign: 'left', lineHeight: 1.25, whiteSpace: 'pre-line' }}>
              {data.statLabel}
            </span>
          </div>
        )}
        <button
          onClick={onClose}
          style={{
            marginTop: 20,
            width: '100%',
            border: 'none',
            cursor: 'pointer',
            padding: '15px',
            borderRadius: 99,
            background: 'var(--gm-accent)',
            color: 'var(--gm-accent-ink)',
            fontWeight: 800,
            fontSize: 15.5,
          }}
        >
          {data.cta || 'Nice!'}
        </button>
      </div>
    </div>
  )
}
