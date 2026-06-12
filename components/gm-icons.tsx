// Green Mobility icon set + Sprout mascot — ported from the design handoff.
import type { CSSProperties } from 'react'

type IconName =
  | 'home' | 'trip' | 'board' | 'gift' | 'feed' | 'user' | 'flame' | 'leaf'
  | 'plus' | 'bell' | 'gear' | 'chevron' | 'chevDown' | 'lock' | 'coin' | 'pin'
  | 'clock' | 'bolt' | 'share' | 'check' | 'target' | 'route' | 'tree' | 'seed'
  | 'moon' | 'medal' | 'star' | 'arrowUp' | 'arrowDown' | 'x' | 'play' | 'pause'
  | 'sliders' | 'globe' | 'users'

export function GMIcon({
  name,
  size = 24,
  stroke = 'currentColor',
  sw = 2,
  fill = 'none',
  style,
}: {
  name: IconName
  size?: number
  stroke?: string
  sw?: number
  fill?: string
  style?: CSSProperties
}) {
  const p = { fill: 'none', stroke, strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  const paths: Record<IconName, React.ReactNode> = {
    home: <><path {...p} d="M4 11l8-7 8 7" /><path {...p} d="M6 10v9a1 1 0 001 1h10a1 1 0 001-1v-9" /></>,
    trip: <><circle {...p} cx="12" cy="12" r="9" /><path {...p} fill={stroke} d="M10 8.5l6 3.5-6 3.5z" /></>,
    board: <><path {...p} d="M7 20v-6M12 20V8M17 20v-9" /><path {...p} d="M4 20h16" /></>,
    gift: <><rect {...p} x="4" y="9" width="16" height="11" rx="1.5" /><path {...p} d="M4 13h16M12 9v11" /><path {...p} d="M12 9c-1-3-6-3-5 0M12 9c1-3 6-3 5 0" /></>,
    feed: <><path {...p} d="M12 20s-7-4.5-7-9a4 4 0 017-2.6A4 4 0 0119 11c0 4.5-7 9-7 9z" /></>,
    user: <><circle {...p} cx="12" cy="8" r="3.4" /><path {...p} d="M5.5 19a6.5 6.5 0 0113 0" /></>,
    flame: <><path {...p} d="M12 3c1 3 5 4.5 5 9a5 5 0 01-10 0c0-2 1-3 1.6-4.2C9.5 9 11.5 8 12 3z" /><path {...p} d="M12 20a2.4 2.4 0 002-3.7c-.7 1-1.3 1-2 .3-.9-.9-.4-2 .2-2.6-1.8.3-2.7 1.6-2.7 3A2.4 2.4 0 0012 20z" /></>,
    leaf: <><path {...p} d="M5 19c0-8 6-13 14-13 0 8-5 14-13 14" /><path {...p} d="M5 19c3-4 6-6 9-7" /></>,
    plus: <><path {...p} d="M12 5v14M5 12h14" /></>,
    bell: <><path {...p} d="M6 16V11a6 6 0 1112 0v5l1.5 2H4.5L6 16z" /><path {...p} d="M10 20a2 2 0 004 0" /></>,
    gear: <><circle {...p} cx="12" cy="12" r="3" /><path {...p} d="M12 3v2.5M12 18.5V21M21 12h-2.5M5.5 12H3M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8M18.4 18.4l-1.8-1.8M7.4 7.4L5.6 5.6" /></>,
    chevron: <><path {...p} d="M9 6l6 6-6 6" /></>,
    chevDown: <><path {...p} d="M6 9l6 6 6-6" /></>,
    lock: <><rect {...p} x="5" y="11" width="14" height="9" rx="2" /><path {...p} d="M8 11V8a4 4 0 018 0v3" /></>,
    coin: <><circle {...p} cx="12" cy="12" r="8" /><path {...p} d="M12 8v8M9.5 9.5h4a1.5 1.5 0 010 3h-3a1.5 1.5 0 000 3h4" /></>,
    pin: <><path {...p} d="M12 21c4-4.5 6-7.5 6-10a6 6 0 10-12 0c0 2.5 2 5.5 6 10z" /><circle {...p} cx="12" cy="11" r="2.2" /></>,
    clock: <><circle {...p} cx="12" cy="12" r="8" /><path {...p} d="M12 8v4.5l3 1.7" /></>,
    bolt: <><path {...p} d="M13 3L5 13h5l-1 8 8-10h-5l1-8z" /></>,
    share: <><circle {...p} cx="6" cy="12" r="2.4" /><circle {...p} cx="17" cy="6" r="2.4" /><circle {...p} cx="17" cy="18" r="2.4" /><path {...p} d="M8.2 11l6.6-3.6M8.2 13l6.6 3.6" /></>,
    check: <><path {...p} d="M5 12.5l4.5 4.5L19 7" /></>,
    target: <><circle {...p} cx="12" cy="12" r="8" /><circle {...p} cx="12" cy="12" r="4" /><circle {...p} cx="12" cy="12" r="0.6" fill={stroke} /></>,
    route: <><circle {...p} cx="6" cy="6" r="2.2" /><circle {...p} cx="18" cy="18" r="2.2" /><path {...p} d="M8 6h6a3 3 0 010 6H10a3 3 0 000 6h6" /></>,
    tree: <><path {...p} d="M12 4l5 7h-3l3 5H7l3-5H7l5-7z" /><path {...p} d="M12 16v5" /></>,
    seed: <><path {...p} d="M16 5C9 6 6 11 7 18c7-1 10-6 9-13z" /><path {...p} d="M9 16c2-3 4-5 6-6" /></>,
    moon: <><path {...p} d="M19 13.5A7 7 0 1110.5 5 5.6 5.6 0 0019 13.5z" /></>,
    medal: <><circle {...p} cx="12" cy="14" r="5" /><path {...p} d="M9 9.5L7 3h10l-2 6.5M12 12v4M10.3 13.3l3.4 1.4" /></>,
    star: <><path {...p} d="M12 4l2.3 4.8 5.2.7-3.8 3.6 1 5.2-4.7-2.5-4.7 2.5 1-5.2L4.5 9.5l5.2-.7L12 4z" /></>,
    arrowUp: <><path {...p} d="M12 19V6M6 11l6-6 6 6" /></>,
    arrowDown: <><path {...p} d="M12 5v13M6 13l6 6 6-6" /></>,
    x: <><path {...p} d="M6 6l12 12M18 6L6 18" /></>,
    play: <><path {...p} fill={stroke} d="M8 6l11 6-11 6z" /></>,
    pause: <><path {...p} d="M9 6v12M15 6v12" /></>,
    sliders: <><path {...p} d="M4 8h10M18 8h2M4 16h2M10 16h10" /><circle {...p} cx="16" cy="8" r="2" /><circle {...p} cx="8" cy="16" r="2" /></>,
    globe: <><circle {...p} cx="12" cy="12" r="8" /><path {...p} d="M4 12h16M12 4c2.5 2.5 2.5 13.5 0 16M12 4c-2.5 2.5-2.5 13.5 0 16" /></>,
    users: <><circle {...p} cx="9" cy="9" r="3" /><path {...p} d="M4 19a5 5 0 0110 0" /><path {...p} d="M15.5 6.5a3 3 0 010 5.6M16 19a5 5 0 00-1.5-3.6" /></>,
  }
  void fill
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={style} aria-hidden="true">
      {paths[name] ?? null}
    </svg>
  )
}

export type GlyphMode = 'walk' | 'bike' | 'bus' | 'train' | 'car' | 'moto'

export function ModeGlyph({
  mode,
  size = 24,
  stroke = 'currentColor',
  sw = 2,
}: {
  mode: GlyphMode
  size?: number
  stroke?: string
  sw?: number
}) {
  const p = { fill: 'none', stroke, strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  const g: Record<GlyphMode, React.ReactNode> = {
    walk: <><circle {...p} cx="13" cy="4.5" r="1.6" /><path {...p} d="M13 7l-2.2 4 2.4 2 .6 5M10.8 11L8 13M15.4 13l1.6 2.5M11.5 16L9 21" /></>,
    bike: <><circle {...p} cx="6" cy="16" r="3.4" /><circle {...p} cx="18" cy="16" r="3.4" /><path {...p} d="M6 16l3.5-6h4l2.5 6M9.5 10h5M13.5 7h2.5" /><circle {...p} cx="12.5" cy="6.5" r="1.2" /></>,
    bus: <><rect {...p} x="5" y="5" width="14" height="11" rx="2" /><path {...p} d="M5 11h14M9 5v6" /><circle {...p} cx="8.5" cy="18.5" r="1.4" /><circle {...p} cx="15.5" cy="18.5" r="1.4" /></>,
    train: <><rect {...p} x="6" y="4" width="12" height="12" rx="3" /><path {...p} d="M6 11h12M9.5 4v7" /><circle {...p} cx="9" cy="13.5" r="0.7" fill={stroke} /><circle {...p} cx="15" cy="13.5" r="0.7" fill={stroke} /><path {...p} d="M8 17l-2 3M16 17l2 3" /></>,
    car: <><path {...p} d="M4 16v-3l2-5a2 2 0 012-1.3h8A2 2 0 0118 8l2 5v3" /><path {...p} d="M4 16h16M5 13h14" /><circle {...p} cx="8" cy="16.5" r="1.5" /><circle {...p} cx="16" cy="16.5" r="1.5" /></>,
    moto: <><circle {...p} cx="5.5" cy="16" r="3" /><circle {...p} cx="18.5" cy="16" r="3" /><path {...p} d="M5.5 16l5-5h4l2 5M10 11h6M14.5 8.5h2.5" /></>,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {g[mode] ?? g.walk}
    </svg>
  )
}

export function Sprout({
  size = 96,
  mood = 'happy',
  accent = '#C6F24E',
  style,
}: {
  size?: number
  mood?: 'happy' | 'cheer' | 'sleepy'
  accent?: string
  style?: CSSProperties
}) {
  const eye = '#15231C'
  const body = '#1E7A4D'
  const bodyDark = '#0F3D2A'
  const belly = '#3FA86A'
  return (
    <svg width={size} height={size * 1.08} viewBox="0 0 100 108" style={style} aria-hidden="true">
      {mood === 'cheer' && (
        <g opacity="0.9">
          <path d="M16 18l1.4 3.2L20.6 22.6 17.4 24 16 27.2 14.6 24 11.4 22.6 14.6 21.2z" fill={accent} />
          <path d="M84 12l1 2.4 2.4 1-2.4 1L84 19.8 83 17.4 80.6 16.4 83 15.4z" fill={accent} />
        </g>
      )}
      <path d="M50 30C50 22 50 18 50 14" stroke={bodyDark} strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <path d="M50 20C44 12 33 11 27 13c0 8 8 14 16 13 4-0.5 7-3 7-6z" fill={body} />
      <path d="M50 16C57 9 68 9 74 12c-1 8-9 13-17 11-3.5-0.8-6-3.4-7-7z" fill={belly} />
      <path d="M33 15c4 1 8 3 11 6M67 14c-4 1.5-8 4-10 7" stroke={bodyDark} strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.5" />
      <ellipse cx="50" cy="68" rx="33" ry="33" fill={body} />
      <path d="M50 35a33 33 0 00-26 53c-2-5-3-10-3-16 0-19 14-34 32-37-1 0-2 0-3 0z" fill={belly} opacity="0.45" />
      <ellipse cx="50" cy="74" rx="20" ry="18" fill={belly} opacity="0.5" />
      <ellipse cx="34" cy="72" rx="5" ry="3.4" fill={accent} opacity="0.85" />
      <ellipse cx="66" cy="72" rx="5" ry="3.4" fill={accent} opacity="0.85" />
      {mood === 'sleepy' ? (
        <>
          <path d="M37 64c2.5 2.5 6 2.5 8.5 0" stroke={eye} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M54.5 64c2.5 2.5 6 2.5 8.5 0" stroke={eye} strokeWidth="3" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <circle cx="41" cy="64" r="4" fill={eye} />
          <circle cx="59" cy="64" r="4" fill={eye} />
          <circle cx="42.4" cy="62.6" r="1.3" fill="#fff" />
          <circle cx="60.4" cy="62.6" r="1.3" fill="#fff" />
        </>
      )}
      {mood === 'cheer' ? (
        <path d="M44 73c0 4 3 6.5 6 6.5s6-2.5 6-6.5z" fill={bodyDark} />
      ) : mood === 'sleepy' ? (
        <path d="M47 75c1.5 1.2 4.5 1.2 6 0" stroke={bodyDark} strokeWidth="2.4" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M44 73c1.5 3 4 4.5 6 4.5s4.5-1.5 6-4.5" stroke={bodyDark} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      )}
    </svg>
  )
}
