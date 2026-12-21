'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function LoginButton() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleLogin() {
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'discord',
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback`,
      },
    })

    // On success the browser is already heading to Discord,
    // so we only need to do something if it failed.
    if (error) {
      setError(error.message)
      setLoading(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleLogin}
        disabled={loading}
        className="w-full rounded bg-[#5865F2] px-4 py-2 font-semibold text-white hover:bg-[#4752c4] disabled:opacity-60"
      >
        {loading ? 'Redirecting to Discord…' : 'Log in with Discord'}
      </button>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
    </>
  )
}
