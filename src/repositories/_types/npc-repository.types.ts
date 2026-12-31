import type { Tables } from '@/lib/supabase/types/database.types'
import type { Npc } from '@/domain/schema/npc.schema'

// One NPC in a GM's library. The stat block has been checked with npcSchema
export type StoredNpc = {
  id: string
  gmId: string
  statBlock: Npc
  createdAt: string
  updatedAt: string
}

// The columns the repository reads. (name, kind, tier, and level are copied out of data
// by the database, for sorting; the stat block in data is what the app uses.)
export type NpcRow = Pick<Tables<'npcs'>, 'id' | 'gm_id' | 'data' | 'created_at' | 'updated_at'>
