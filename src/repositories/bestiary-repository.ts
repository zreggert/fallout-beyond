import 'server-only'
import type { AppSupabaseClient } from '@/lib/supabase/server'
import { npcSchema, type Npc } from '@/domain/schema/npc.schema'
import type { NpcKind } from '@/domain/rules/reference-data'
import type {
  BestiaryEntry,
  BestiaryOutcome,
  BestiaryRow,
} from '@/repositories/_types/bestiary-repository.types'

// The sharer's display name comes along, for the bestiary to show who shared it,
// and the number of GMs who've copied it.
const BESTIARY_COLUMNS =
  'id, shared_by, data, created_at, updated_at, sharer:profiles (display_name), copies:bestiary_copies (count)'

// Postgres's error code for "this would break a unique constraint". For the
// bestiary, that means an entry of that kind already has the name.
const UNIQUE_VIOLATION = '23505'

// Checked with the schema, as for NPCs in the library.
function toBestiaryEntry(row: BestiaryRow): BestiaryEntry {
  const statBlock = npcSchema.safeParse(row.data)
  if (!statBlock.success) {
    throw new Error(`Bestiary entry ${row.id} has an invalid stat block`, {
      cause: statBlock.error,
    })
  }

  return {
    id: row.id,
    sharedBy: row.shared_by,
    sharerName: row.sharer?.display_name ?? null,
    // The count comes back as a list with one row.
    copyCount: row.copies[0]?.count ?? 0,
    statBlock: statBlock.data,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

// Every shared entry, in name order (ignoring capitals).
export async function listBestiaryEntries(supabase: AppSupabaseClient): Promise<BestiaryEntry[]> {
  const { data, error } = await supabase
    .from('bestiary_entries')
    .select(BESTIARY_COLUMNS)
    .order('name_key')

  if (error) {
    throw new Error(`Could not load the bestiary: ${error.message}`, { cause: error })
  }

  return data.map(toBestiaryEntry)
}

export async function findBestiaryEntryById(
  supabase: AppSupabaseClient,
  id: string,
): Promise<BestiaryEntry | null> {
  const { data, error } = await supabase
    .from('bestiary_entries')
    .select(BESTIARY_COLUMNS)
    .eq('id', id)
    .maybeSingle()

  if (error) {
    throw new Error(`Could not load bestiary entry ${id}: ${error.message}`, { cause: error })
  }

  return data ? toBestiaryEntry(data) : null
}

// The entry of this kind with this name, ignoring capitals, if anyone has shared one.
export async function findBestiaryEntryByName(
  supabase: AppSupabaseClient,
  kind: NpcKind,
  name: string,
): Promise<BestiaryEntry | null> {
  const { data, error } = await supabase
    .from('bestiary_entries')
    .select(BESTIARY_COLUMNS)
    .eq('kind', kind)
    .eq('name_key', name.toLowerCase())
    .maybeSingle()

  if (error) {
    throw new Error(`Could not look up ${name} in the bestiary: ${error.message}`, {
      cause: error,
    })
  }

  return data ? toBestiaryEntry(data) : null
}

// The sharer is whoever is logged in (the column's default).
export async function insertBestiaryEntry(
  supabase: AppSupabaseClient,
  statBlock: Npc,
): Promise<BestiaryOutcome> {
  const { data, error } = await supabase
    .from('bestiary_entries')
    .insert({ data: statBlock })
    .select(BESTIARY_COLUMNS)
    .single()

  if (error?.code === UNIQUE_VIOLATION) return { ok: false, reason: 'name-taken' }
  if (error) {
    throw new Error(`Could not share ${statBlock.name}: ${error.message}`, { cause: error })
  }

  return { ok: true, entry: toBestiaryEntry(data) }
}

// Replaces a shared stat block. Only the sharer's own entries change.
export async function updateBestiaryEntry(
  supabase: AppSupabaseClient,
  id: string,
  statBlock: Npc,
): Promise<BestiaryOutcome> {
  const { data, error } = await supabase
    .from('bestiary_entries')
    .update({ data: statBlock })
    .eq('id', id)
    .select(BESTIARY_COLUMNS)
    .maybeSingle()

  if (error?.code === UNIQUE_VIOLATION) return { ok: false, reason: 'name-taken' }
  if (error) {
    throw new Error(`Could not update bestiary entry ${id}: ${error.message}`, { cause: error })
  }

  return data ? { ok: true, entry: toBestiaryEntry(data) } : { ok: false, reason: 'not-yours' }
}

// Notes that this GM copied the entry. A GM who has copied it before is already
// counted, so that's not an error. The policy refuses a GM's own entry, so the
// service only calls this for someone else's.
export async function insertBestiaryCopy(
  supabase: AppSupabaseClient,
  entryId: string,
): Promise<void> {
  const { error } = await supabase.from('bestiary_copies').insert({ entry_id: entryId })

  if (error?.code === UNIQUE_VIOLATION) return
  if (error) {
    throw new Error(`Could not count the copy of bestiary entry ${entryId}: ${error.message}`, {
      cause: error,
    })
  }
}

// Returns false if nothing was deleted: it doesn't exist or this user didn't share it.
// Copies GMs made into their libraries stay.
export async function deleteBestiaryEntry(
  supabase: AppSupabaseClient,
  id: string,
): Promise<boolean> {
  const { data, error } = await supabase.from('bestiary_entries').delete().eq('id', id).select('id')

  if (error) {
    throw new Error(`Could not delete bestiary entry ${id}: ${error.message}`, { cause: error })
  }

  return data.length > 0
}
