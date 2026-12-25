import type { Tables } from '@/lib/supabase/types/database.types'

export type Profile = {
  id: string
  displayName: string | null
  avatarUrl: string | null
}

// The database row, as Supabase returns it. Only the repository uses this.
export type ProfileRow = Pick<Tables<'profiles'>, 'id' | 'display_name' | 'avatar_url'>
