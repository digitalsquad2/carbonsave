'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { GMIcon } from './gm-icons'

const NAV_LEFT = [
  { href: '/dashboard', label: 'Home', icon: 'home' as const },
  { href: '/leaderboard', label: 'Ranks', icon: 'board' as const },
]
const NAV_RIGHT = [
  { href: '/rewards', label: 'Rewards', icon: 'gift' as const },
  { href: '/profile', label: 'You', icon: 'user' as const },
]

// Apply the persisted dark-mode preference to the document root.
export function useGMDarkMode() {
  useEffect(() => {
    const apply = () => {
      const dark = localStorage.getItem('gm-dark') === '1'
      document.documentElement.classList.toggle('gm-dark', dark)
    }
    apply()
    window.addEventListener('gm-dark-change', apply)
    return () => window.removeEventListener('gm-dark-change', apply)
  }, [])
}

export function GMBottomNav() {
  const pathname = usePathname()
  useGMDarkMode()

  // The trip screen is a full-screen flow with its own controls — hide the nav + FAB.
  if (pathname === '/trip') return null

  return (
    <>
      {/* Start-a-trip FAB — centred, raised above the nav notch */}
      <Link
        href="/trip"
        aria-label="Start a trip"
        className="fixed left-1/2 z-30 flex items-center justify-center"
        style={{
          transform: 'translateX(-50%)',
          bottom: 30,
          width: 60,
          height: 60,
          borderRadius: '50%',
          background: 'var(--gm-accent)',
          color: 'var(--gm-accent-ink)',
          border: '5px solid var(--gm-surface)',
          boxShadow: '0 10px 26px -6px var(--gm-accent-glow), 0 2px 6px rgba(0,0,0,0.15)',
          animation: 'gm-fab 0.4s cubic-bezier(.2,1.4,.4,1)',
        }}
      >
        <GMIcon name="plus" size={28} stroke="var(--gm-accent-ink)" sw={2.6} />
      </Link>

      <nav
        className="fixed inset-x-0 bottom-0 z-25 mx-auto flex max-w-md items-start"
        style={{
          background: 'var(--gm-surface)',
          borderTop: '1px solid var(--gm-line)',
          paddingTop: 9,
          paddingBottom: 24,
          boxShadow: '0 -8px 24px -14px rgba(0,0,0,0.18)',
        }}
      >
        <div className="flex flex-1 justify-around">
          {NAV_LEFT.map((n) => (
            <NavItem key={n.href} item={n} active={pathname === n.href} />
          ))}
        </div>
        {/* gap reserved for the centred FAB */}
        <div style={{ width: 72, flexShrink: 0 }} />
        <div className="flex flex-1 justify-around">
          {NAV_RIGHT.map((n) => (
            <NavItem key={n.href} item={n} active={pathname === n.href} />
          ))}
        </div>
      </nav>
    </>
  )
}

function NavItem({
  item,
  active,
}: {
  item: { href: string; label: string; icon: 'home' | 'board' | 'gift' | 'feed' | 'user' }
  active: boolean
}) {
  return (
    <Link href={item.href} className="flex flex-col items-center" style={{ gap: 4, padding: '2px 8px' }}>
      <span
        style={{
          width: 46,
          height: 30,
          borderRadius: 99,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: active ? 'var(--gm-accent)' : 'transparent',
          transition: 'all 0.2s',
        }}
      >
        <GMIcon name={item.icon} size={22} stroke={active ? 'var(--gm-accent-ink)' : 'var(--gm-faint)'} sw={active ? 2.3 : 2} />
      </span>
      <span style={{ fontSize: 10.5, fontWeight: active ? 800 : 600, color: active ? 'var(--gm-ink)' : 'var(--gm-faint)' }}>
        {item.label}
      </span>
    </Link>
  )
}
