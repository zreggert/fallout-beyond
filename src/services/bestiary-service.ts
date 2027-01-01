import 'server-only'
import { notFound } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import {
  deleteBestiaryEntry,
  findBestiaryEntryById,
  findBestiaryEntryByName,
  insertBestiaryCopy,
  insertBestiaryEntry,
  listBestiaryEntries,
  updateBestiaryEntry,
} from '@/repositories/bestiary-repository'
import { findNpcById, insertNpc } from '@/repositories/npc-repository'
import type { BestiaryEntry } from '@/repositories/_types/bestiary-repository.types'
import type { StoredNpc } from '@/repositories/_types/npc-repository.types'
import { requireUser } from '@/services/auth-service'
import type { Npc } from '@/domain/schema/npc.schema'
import type { BestiaryListEntry, NpcDone, ShareResult } from '@/services/_types/npc-service.types'

// Every entry any GM has shared.
export async function listBestiary(): Promise<BestiaryListEntry[]> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  const entries = await listBestiaryEntries(supabase)

  return entries.map((entry) => ({ ...entry, mine: entry.sharedBy === user.id }))
}

// One shared entry, or the 404 page.
export async function getBestiaryEntry(entryId: string): Promise<BestiaryListEntry> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!z.uuid().safeParse(entryId).success) notFound()

  const entry = await findBestiaryEntryById(supabase, entryId)
  if (!entry) notFound()

  return { ...entry, mine: entry.sharedBy === user.id }
}

// The entry this GM shared from an NPC with this kind and name, if they have.
// Sharing again updates it. Another GM's entry with the name doesn't count.
export async function findMySharedCopy(npc: Npc): Promise<BestiaryEntry | null> {
  const supabase = await createClient()
  const user = await requireUser(supabase)

  const entry = await findBestiaryEntryByName(supabase, npc.kind, npc.name)
  return entry?.sharedBy === user.id ? entry : null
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
  // GM notes are only for the GM who wrote them, so they stay behind.
  const statBlock = { ...npc.statBlock, notes: '' }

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
// It counts towards the entry's copies, unless the GM shared it themselves.
export async function copyToLibrary(entryId: string): Promise<StoredNpc> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!z.uuid().safeParse(entryId).success) notFound()

  const entry = await findBestiaryEntryById(supabase, entryId)
  if (!entry) notFound()

  const npc = await insertNpc(supabase, entry.statBlock)
  if (entry.sharedBy !== user.id) await insertBestiaryCopy(supabase, entry.id)
  return npc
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
