import type { Tables } from '@/lib/supabase/types/database.types'
import type { Npc } from '@/domain/schema/npc.schema'

// A stat block shared with every GM. sharedBy and sharerName are null if the
// sharer's account has gone; sharerName is also null if they have no display name.
export type BestiaryEntry = {
  id: string
  sharedBy: string | null
  sharerName: string | null
  // How many other GMs have copied it into their NPCs, each counted once.
  copyCount: number
  statBlock: Npc
  createdAt: string
  updatedAt: string
}

export type BestiaryRow = Pick<
  Tables<'bestiary_entries'>,
  'id' | 'shared_by' | 'data' | 'created_at' | 'updated_at'
> & {
  sharer: Pick<Tables<'profiles'>, 'display_name'> | null
  copies: { count: number }[]
}

// Sharing or updating an entry. Names are unique per kind (ignoring capitals), and
// only the sharer can update theirs.
export type BestiaryOutcome =
  { ok: true; entry: BestiaryEntry } | { ok: false; reason: 'name-taken' | 'not-yours' }
