import 'server-only'
import type { AppSupabaseClient } from '@/lib/supabase/server'
import { npcSchema, type Npc } from '@/domain/schema/npc.schema'
import type { NpcRow, StoredNpc } from '@/repositories/_types/npc-repository.types'

const NPC_COLUMNS = 'id, gm_id, data, created_at, updated_at'

// The data column is plain JSON to the database. Checking it with the schema here means
// the rest of the app can trust it's a valid stat block. The campaign NPC repo uses this
// too, for the NPCs it loads alongside.
export function toStoredNpc(row: NpcRow): StoredNpc {
  const statBlock = npcSchema.safeParse(row.data)
  if (!statBlock.success) {
    throw new Error(`NPC ${row.id} has an invalid stat block`, { cause: statBlock.error })
  }

  return {
    id: row.id,
    gmId: row.gm_id,
    statBlock: statBlock.data,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

// This GM's library, in name order. The database only returns their own NPCs.
export async function listNpcs(supabase: AppSupabaseClient): Promise<StoredNpc[]> {
  const { data, error } = await supabase.from('npcs').select(NPC_COLUMNS).order('name')

  if (error) {
    throw new Error(`Could not list NPCs: ${error.message}`, { cause: error })
  }

  return data.map(toStoredNpc)
}

// Returns null if the NPC doesn't exist or isn't this GM's.
export async function findNpcById(
  supabase: AppSupabaseClient,
  id: string,
): Promise<StoredNpc | null> {
  const { data, error } = await supabase.from('npcs').select(NPC_COLUMNS).eq('id', id).maybeSingle()

  if (error) {
    throw new Error(`Could not load NPC ${id}: ${error.message}`, { cause: error })
  }

  return data ? toStoredNpc(data) : null
}

// The new NPC's GM is whoever is logged in (the column's default).
export async function insertNpc(supabase: AppSupabaseClient, statBlock: Npc): Promise<StoredNpc> {
  const { data, error } = await supabase
    .from('npcs')
    .insert({ data: statBlock })
    .select(NPC_COLUMNS)
    .single()

  if (error) {
    throw new Error(`Could not save ${statBlock.name}: ${error.message}`, { cause: error })
  }

  return toStoredNpc(data)
}

// Replaces the whole stat block. Returns null if the NPC doesn't exist or isn't this GM's.
export async function updateNpc(
  supabase: AppSupabaseClient,
  id: string,
  statBlock: Npc,
): Promise<StoredNpc | null> {
  const { data, error } = await supabase
    .from('npcs')
    .update({ data: statBlock })
    .eq('id', id)
    .select(NPC_COLUMNS)
    .maybeSingle()

  if (error) {
    throw new Error(`Could not update NPC ${id}: ${error.message}`, { cause: error })
  }

  return data ? toStoredNpc(data) : null
}

// Returns false is nothing was deleted. The NPC leaves every campaign it was in.
export async function deleteNpc(supabase: AppSupabaseClient, id: string): Promise<boolean> {
  const { data, error } = await supabase.from('npcs').delete().eq('id', id).select('id')

  if (error) {
    throw new Error(`Could not delete NPC ${id}: ${error.message}`, { cause: error })
  }

  return data.length > 0
}
