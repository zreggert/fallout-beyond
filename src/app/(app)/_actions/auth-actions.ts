'use server'

import { redirect } from 'next/navigation'
import { signout } from '@/services/auth-service'

// The header's Sign out button
export async function signOutAction(): Promise<void> {
  await signout()
  redirect('/login')
}
