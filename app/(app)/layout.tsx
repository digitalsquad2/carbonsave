import { GMBottomNav } from '@/components/gm-nav'
import { TripTrackingProvider } from '@/components/trip-tracking'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <TripTrackingProvider>
      <div className="relative min-h-screen" style={{ background: 'var(--gm-bg)' }}>
        <main className="min-h-screen">{children}</main>
        <GMBottomNav />
      </div>
    </TripTrackingProvider>
  )
}
