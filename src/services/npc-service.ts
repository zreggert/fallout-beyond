import 'server-only'
import { notFound } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import type { AppSupabaseClient } from '@/lib/supabase/server'
import {
  deleteNpc as deleteNpcRow,
  findNpcById,
  insertNpc,
  listNpcs,
  updateNpc as updateNpcRow,
} from '@/repositories/npc-repository'
import type { StoredNpc } from '@/repositories/_types/npc-repository.types'
import { requireUser } from '@/services/auth-service'
import type { Npc } from '@/domain/schema/npc.schema'

// Loads one of this GM's NPCs, or shows the 404 page. Other GMs' NPCs look the
// same as missing ones. A malformed id would make Postgres throw, so it's
// checked first.
async function loadNpc(supabase: AppSupabaseClient, id: string): Promise<StoredNpc> {
  if (!z.uuid().safeParse(id).success) notFound()

  const npc = await findNpcById(supabase, id)
  if (!npc) notFound()

  return npc
}

// The GM's library.
export async function listMyNpcs(): Promise<StoredNpc[]> {
  const supabase = await createClient()
  await requireUser(supabase)
  return listNpcs(supabase)
}

export async function getNpc(id: string): Promise<StoredNpc> {
  const supabase = await createClient()
  await requireUser(supabase)
  return loadNpc(supabase, id)
}

// The stat block is checked by the action's schema. The book's guidelines are
// only warnings (npcWarnings), so nothing here refuses it.
export async function createNpc(statBlock: Npc): Promise<StoredNpc> {
  const supabase = await createClient()
  await requireUser(supabase)
  return insertNpc(supabase, statBlock)
}

// Changing the library copy changes it in every campaign it's in. A shared
// bestiary copy stays as it was until the GM shares again.
export async function updateNpc(id: string, statBlock: Npc): Promise<StoredNpc> {
  const supabase = await createClient()
  await requireUser(supabase)
  await loadNpc(supabase, id)

  const updated = await updateNpcRow(supabase, id, statBlock)
  if (!updated) notFound()
  return updated
}

// The NPC leaves every campaign it was in.
export async function deleteNpc(id: string): Promise<void> {
  const supabase = await createClient()
  await requireUser(supabase)
  await loadNpc(supabase, id)

  if (!(await deleteNpcRow(supabase, id))) notFound()
}
