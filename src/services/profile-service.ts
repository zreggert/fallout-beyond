import 'server-only'
import { createClient } from '@/lib/supabase/server'
import { findProfileById } from '@/repositories/profile-repository'
import { requireUser } from '@/services/auth-service'
import type { MyProfile } from '@/services/_types/profile-service.types'

const DEFAULT_DISPLAY_NAME = 'Wastelander'

export async function getMyProfile(): Promise<MyProfile> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  const profile = await findProfileById(supabase, user.id)

  return {
    id: user.id,
    displayName: profile?.displayName ?? user.user_metadata.full_name ?? DEFAULT_DISPLAY_NAME,
    avatarUrl: profile?.avatarUrl ?? user.user_metadata.avatar_url ?? null,
  }
}
