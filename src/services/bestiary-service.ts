import 'server-only'
import { notFound } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import {
  deleteBestiaryEntry,
  findBestiaryEntryById,
  findBestiaryEntryByName,
  insertBestiaryEntry,
  listBestiaryEntries,
  updateBestiaryEntry,
} from '@/repositories/bestiary-repository'
import { findNpcById, insertNpc } from '@/repositories/npc-repository'
import type { StoredNpc } from '@/repositories/_types/npc-repository.types'
import { requireUser } from '@/services/auth-service'
import type { BestiaryListEntry, NpcDone, ShareResult } from '@/services/_types/npc-service.types'

// Every entry any GM has shared.
export async function listBestiary(): Promise<BestiaryListEntry[]> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  const entries = await listBestiaryEntries(supabase)

  return entries.map((entry) => ({ ...entry, mine: entry.sharedBy === user.id }))
}

// Shares one of this GM's NPCs. If they've already shared one with that name,
// the shared copy is brought up to date instead. Someone else's entry with that
// name is left alone, and the GM is asked to rename theirs.
export async function shareNpc(npcId: string): Promise<ShareResult> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!z.uuid().safeParse(npcId).success) notFound()

  const npc = await findNpcById(supabase, npcId)
  if (!npc) notFound()
  const { statBlock } = npc

  const added = await insertBestiaryEntry(supabase, statBlock)
  if (added.ok) return { ok: true, entry: added.entry, replaced: false }

  const existing = await findBestiaryEntryByName(supabase, statBlock.kind, statBlock.name)
  const nameTaken = {
    ok: false,
    error: `Another GM has already shared a ${statBlock.kind} called ${statBlock.name}. Rename yours to share it.`,
  } as const
  if (!existing || existing.sharedBy !== user.id) return nameTaken

  const replaced = await updateBestiaryEntry(supabase, existing.id, statBlock)
  if (!replaced.ok) return nameTaken
  return { ok: true, entry: replaced.entry, replaced: true }
}

// Copies a shared entry into this GM's library, as a new NPC that's theirs to change.
export async function copyToLibrary(entryId: string): Promise<StoredNpc> {
  const supabase = await createClient()
  await requireUser(supabase)
  if (!z.uuid().safeParse(entryId).success) notFound()

  const entry = await findBestiaryEntryById(supabase, entryId)
  if (!entry) notFound()

  return insertNpc(supabase, entry.statBlock)
}

// Only the GM who shared an entry can remove it. Copies in libraries stay.
export async function removeSharedEntry(entryId: string): Promise<NpcDone> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!z.uuid().safeParse(entryId).success) notFound()

  const entry = await findBestiaryEntryById(supabase, entryId)
  if (!entry) notFound()
  if (entry.sharedBy !== user.id) {
    return { ok: false, error: 'Only the GM who shared it can remove it' }
  }

  if (!(await deleteBestiaryEntry(supabase, entryId))) notFound()
  return { ok: true }
}
