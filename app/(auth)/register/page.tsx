'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Sprout } from '@/components/gm-icons'

export default function RegisterPage() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function signUp(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { data, error } = await supabase.auth.signUp({ email, password })
    setLoading(false)
    if (error) {
      setError(error.message)
      return
    }
    if (data.session) {
      router.push('/onboarding')
      router.refresh()
    } else {
      // Email confirmation is enabled on the Supabase project — sign-in won't
      // work until confirmed. Disable "Confirm email" in Supabase Auth settings
      // for instant sign-up.
      setError('Account created. Please log in.')
    }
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
        <Sprout size={72} mood="cheer" accent="var(--gm-accent)" style={{ margin: '0 auto 8px' }} />
        <h1 style={{ fontFamily: 'var(--font-bricolage), sans-serif', fontWeight: 800, fontSize: 26, color: 'var(--gm-ink)', letterSpacing: -0.6 }}>
          Join the movement
        </h1>
        <p style={{ marginTop: 4, fontSize: 14, color: 'var(--gm-muted)' }}>Travel green, earn rewards.</p>

        <form onSubmit={signUp} className="mt-8" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={input} />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min 6 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={input}
          />
          {error && <p style={{ fontSize: 13.5, color: '#FF5B5B' }}>{error}</p>}
          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', borderRadius: 99, border: 'none', background: 'var(--gm-accent)', color: 'var(--gm-accent-ink)', padding: '15px', fontWeight: 800, fontSize: 15, cursor: 'pointer', opacity: loading ? 0.6 : 1 }}
          >
            {loading ? 'Creating account…' : 'Sign up'}
          </button>
        </form>

        <p style={{ marginTop: 24, textAlign: 'center', fontSize: 14, color: 'var(--gm-muted)' }}>
          Already have an account?{' '}
          <Link href="/login" style={{ fontWeight: 700, color: 'var(--gm-green)' }}>
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
