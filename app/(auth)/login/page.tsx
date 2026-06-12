'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Sprout } from '@/components/gm-icons'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function signInWithEmail(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) {
      setError(error.message)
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
          Welcome back
        </h1>
        <p style={{ marginTop: 4, fontSize: 14, color: 'var(--gm-muted)' }}>Log in to keep saving the planet.</p>

        <form onSubmit={signInWithEmail} className="mt-8" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={input} />
          <input type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={input} />
          {error && <p style={{ fontSize: 13.5, color: '#FF5B5B' }}>{error}</p>}
          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', borderRadius: 99, border: 'none', background: 'var(--gm-forest)', color: 'var(--gm-on-forest)', padding: '15px', fontWeight: 800, fontSize: 15, cursor: 'pointer', opacity: loading ? 0.6 : 1 }}
          >
            {loading ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p style={{ marginTop: 24, textAlign: 'center', fontSize: 14, color: 'var(--gm-muted)' }}>
          No account?{' '}
          <Link href="/register" style={{ fontWeight: 700, color: 'var(--gm-green)' }}>
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}
