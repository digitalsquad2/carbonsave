'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Sprout, ModeGlyph } from '@/components/gm-icons'

export default function OnboardingPage() {
  const router = useRouter()
  const supabase = createClient()
  const [userId, setUserId] = useState<string | null>(null)
  const [email, setEmail] = useState<string | null>(null)
  const [username, setUsername] = useState('')
  const [baselineMode, setBaselineMode] = useState<'car' | 'motorcycle'>('car')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push('/login')
        return
      }
      setUserId(data.user.id)
      setEmail(data.user.email ?? null)
    })
  }, [router, supabase])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!userId) return
    setLoading(true)
    setError(null)

    let avatarUrl: string | null = null
    if (avatarFile) {
      const ext = avatarFile.name.split('.').pop()
      const path = `${userId}/avatar.${ext}`
      const { error: upErr } = await supabase.storage.from('avatars').upload(path, avatarFile, { upsert: true })
      if (upErr) {
        setLoading(false)
        setError(upErr.message)
        return
      }
      avatarUrl = supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl
    }

    const { error: insErr } = await supabase.from('users').insert({
      id: userId,
      username: username.trim(),
      email,
      avatar_url: avatarUrl,
      baseline_mode: baselineMode,
    })

    setLoading(false)
    if (insErr) {
      setError(insErr.message.includes('duplicate') ? 'Username taken' : insErr.message)
      return
    }
    router.push('/dashboard')
    router.refresh()
  }

  const input: React.CSSProperties = {
    width: '100%',
    borderRadius: 'var(--gm-r-md)',
    border: '1px solid var(--gm-line)',
    background: 'var(--gm-surface)',
    padding: '14px 16px',
    fontSize: 14,
    color: 'var(--gm-ink)',
    outline: 'none',
  }

  return (
    <div className="flex min-h-screen flex-col justify-center px-6 py-12" style={{ background: 'var(--gm-bg)' }}>
      <div className="mx-auto w-full max-w-sm">
        <Sprout size={72} mood="happy" accent="var(--gm-accent)" style={{ margin: '0 auto 8px' }} />
        <h1 style={{ fontFamily: 'var(--font-bricolage), sans-serif', fontWeight: 800, fontSize: 26, color: 'var(--gm-ink)', letterSpacing: -0.6 }}>
          Set up your profile
        </h1>
        <p style={{ marginTop: 4, fontSize: 14, color: 'var(--gm-muted)' }}>
          We need your usual ride to measure what you save.
        </p>

        <form onSubmit={submit} className="mt-8" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <label style={{ fontSize: 14, fontWeight: 600, color: 'var(--gm-ink)' }}>Username</label>
            <input
              required
              minLength={3}
              maxLength={20}
              placeholder="ecohero99"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{ ...input, marginTop: 6 }}
            />
          </div>

          <div>
            <label style={{ fontSize: 14, fontWeight: 600, color: 'var(--gm-ink)' }}>Avatar (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
              style={{ marginTop: 6, fontSize: 13, color: 'var(--gm-muted)', display: 'block', width: '100%' }}
            />
          </div>

          <div>
            <label style={{ fontSize: 14, fontWeight: 600, color: 'var(--gm-ink)' }}>What do you normally travel by?</label>
            <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {(['car', 'motorcycle'] as const).map((mode) => {
                const active = baselineMode === mode
                const color = mode === 'car' ? 'var(--gm-car)' : 'var(--gm-moto)'
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setBaselineMode(mode)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 6,
                      padding: '14px',
                      borderRadius: 'var(--gm-r-md)',
                      cursor: 'pointer',
                      textTransform: 'capitalize',
                      fontWeight: 700,
                      fontSize: 14,
                      border: active ? `2px solid ${color}` : '2px solid var(--gm-line)',
                      background: active ? `color-mix(in srgb, ${color} 9%, transparent)` : 'var(--gm-surface)',
                      color: active ? 'var(--gm-ink)' : 'var(--gm-muted)',
                    }}
                  >
                    <ModeGlyph mode={mode === 'car' ? 'car' : 'moto'} size={28} stroke={active ? color : 'var(--gm-muted)'} />
                    {mode}
                  </button>
                )
              })}
            </div>
            <p style={{ marginTop: 8, fontSize: 12, color: 'var(--gm-faint)' }}>
              Carbon saved is measured against this baseline.
            </p>
          </div>

          {error && <p style={{ fontSize: 13.5, color: '#FF5B5B' }}>{error}</p>}

          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', borderRadius: 99, border: 'none', background: 'var(--gm-forest)', color: 'var(--gm-on-forest)', padding: '15px', fontWeight: 800, fontSize: 15, cursor: 'pointer', opacity: loading ? 0.6 : 1 }}
          >
            {loading ? 'Saving…' : 'Start saving carbon'}
          </button>
        </form>
      </div>
    </div>
  )
}
