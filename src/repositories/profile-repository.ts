import 'server-only'
import type { AppSupabaseClient } from '@/lib/supabase/server'
import type { Profile, ProfileRow } from '@/repositories/_types/profile-repository.types'

const PROFILE_COLUMNS = 'id, display_name, avatar_url'

function toProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
  }
}

export async function findProfileById(
  supabase: AppSupabaseClient,
  id: string,
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', id)
    .maybeSingle()

  if (error) {
    throw new Error(`Could not load profile ${id}: ${error.message}`, { cause: error })
  }

  return data ? toProfile(data) : null
}
