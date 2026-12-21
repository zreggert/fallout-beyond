import 'server-only'
import type { AppSupabaseClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function requireUser(supabase: AppSupabaseClient) {
  const {
    data: { user },
    error
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/login')
  }

  return user
}

export async function signout() {
    const supabase = await createClient()
    const { error } = await supabase.auth.signOut()

    if (error) {
        throw new Error(`Could not sign out: ${error.message}`, { cause: error })
    }
}