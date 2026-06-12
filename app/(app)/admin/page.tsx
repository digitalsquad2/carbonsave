'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface Reward {
  id: string
  name: string
  partner: string | null
  points_cost: number
  stock_count: number
  is_active: boolean
}

export default function AdminPage() {
  const router = useRouter()
  const supabase = createClient()
  const [allowed, setAllowed] = useState<boolean | null>(null)
  const [rewards, setRewards] = useState<Reward[]>([])

  // New reward form
  const [name, setName] = useState('')
  const [partner, setPartner] = useState('')
  const [cost, setCost] = useState(100)
  const [codes, setCodes] = useState('')
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(() => {
    async function check() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      const { data } = await supabase
        .from('users')
        .select('is_admin')
        .eq('id', user.id)
        .single()
      if (!data?.is_admin) {
        setAllowed(false)
        return
      }
      setAllowed(true)
      loadRewards()
    }
    check()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function loadRewards() {
    const { data } = await supabase
      .from('rewards')
      .select('id, name, partner, points_cost, stock_count, is_active')
      .order('name')
    setRewards(data ?? [])
  }

  async function createReward(e: React.FormEvent) {
    e.preventDefault()
    setMsg(null)
    const codeList = codes
      .split(/[\n,]/)
      .map((c) => c.trim())
      .filter(Boolean)

    const { data: reward, error } = await supabase
      .from('rewards')
      .insert({
        name: name.trim(),
        partner: partner.trim() || null,
        points_cost: cost,
        stock_count: codeList.length,
        is_active: true,
      })
      .select()
      .single()

    if (error || !reward) {
      setMsg(error?.message ?? 'Failed to create reward')
      return
    }

    if (codeList.length > 0) {
      await supabase
        .from('voucher_codes')
        .insert(codeList.map((code) => ({ reward_id: reward.id, code })))
    }

    setName('')
    setPartner('')
    setCost(100)
    setCodes('')
    setMsg(`Created "${reward.name}" with ${codeList.length} codes.`)
    loadRewards()
  }

  async function toggleActive(r: Reward) {
    await supabase.from('rewards').update({ is_active: !r.is_active }).eq('id', r.id)
    loadRewards()
  }

  if (allowed === null) {
    return <p className="py-20 text-center text-sm text-gray-400">Checking access…</p>
  }
  if (allowed === false) {
    return (
      <p className="py-20 text-center text-sm text-red-600">
        Admins only. You don&apos;t have access.
      </p>
    )
  }

  return (
    <div className="px-6 py-8 pb-24">
      <h1 className="text-xl font-bold text-emerald-700">Admin</h1>

      <h2 className="mt-6 text-sm font-semibold text-gray-500">Add reward</h2>
      <form onSubmit={createReward} className="mt-3 space-y-3">
        <input
          required
          placeholder="Reward name (e.g. ZUS RM5 voucher)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm"
        />
        <input
          placeholder="Partner (e.g. ZUS Coffee)"
          value={partner}
          onChange={(e) => setPartner(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm"
        />
        <input
          type="number"
          min={1}
          placeholder="Points cost"
          value={cost}
          onChange={(e) => setCost(Number(e.target.value))}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm"
        />
        <textarea
          placeholder="Voucher codes — one per line or comma-separated"
          value={codes}
          onChange={(e) => setCodes(e.target.value)}
          rows={4}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm"
        />
        <button
          type="submit"
          className="w-full rounded-lg bg-emerald-600 py-3 text-sm font-semibold text-white"
        >
          Create reward
        </button>
        {msg && <p className="text-sm text-emerald-700">{msg}</p>}
      </form>

      <h2 className="mt-8 text-sm font-semibold text-gray-500">Existing rewards</h2>
      <div className="mt-3 space-y-2">
        {rewards.map((r) => (
          <div
            key={r.id}
            className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3 text-sm"
          >
            <div>
              <p className="font-medium">{r.name}</p>
              <p className="text-xs text-gray-400">
                {r.points_cost} pts · {r.stock_count} in stock
              </p>
            </div>
            <button
              onClick={() => toggleActive(r)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                r.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-400'
              }`}
            >
              {r.is_active ? 'Active' : 'Hidden'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
