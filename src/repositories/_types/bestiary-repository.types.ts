import type { Tables } from '@/lib/supabase/types/database.types'
import type { Npc } from '@/domain/schema/npc.schema'

// A stat block shared with every GM. sharedBy is null if the sharer's account has gone.
export type BestiaryEntry = {
  id: string
  sharedBy: string | null
  statBlock: Npc
  createdAt: string
  updatedAt: string
}

export type BestiaryRow = Pick<
  Tables<'bestiary_entries'>,
  'id' | 'shared_by' | 'data' | 'created_at' | 'updated_at'
>

// Sharing or updating an entry. Names are unique per kind (ignoring capitals), and
// only the sharer can update theirs.
export type BestiaryOutcome =
  { ok: true; entry: BestiaryEntry } | { ok: false; reason: 'name-taken' | 'not-yours' }
