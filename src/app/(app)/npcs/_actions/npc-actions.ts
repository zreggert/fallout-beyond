'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { npcSchema } from '@/domain/schema/npc.schema'
import { copyToLibrary, removeSharedEntry, shareNpc } from '@/services/bestiary-service'
import { createNpc, deleteNpc, updateNpc } from '@/services/npc-service'
import { updateNpcSchema, type NpcInput, type UpdateNpcInput } from './schema/npc-actions.schema'

// What the NPC actions give back. null means no error to show. (The same shape as the
// campaign actions' FormState.)
export type FormState = { error: string | null }

// Sharing also says whether it replaced the GM's earlier shared copy.
export type ShareState = { error: string } | { error: null; replaced: boolean }

const NO_ERROR: FormState = { error: null }

// The form checks the stat block as the GM types, so this only shows up if something
// got past it. The path says which field, like "attacks.0.damage".
function firstError(error: z.ZodError): string {
  const issue = error.issues[0]
  if (!issue) return 'Something in the stat block is invalid'
  return issue.path.length > 0 ? `${issue.path.join('.')}: ${issue.message}` : issue.message
}

function invalidId(id: string): boolean {
  return !z.uuid().safeParse(id).success
}

// Every campaign's NPCs tab shows its NPCs' stat blocks, so a changed or deleted NPC
// refreshes them all. (With 'page', the path is the route file's, group included.)
function revalidateCampaignPages() {
  revalidatePath('/(app)/campaigns/[campaignId]/npcs', 'page')
}

// The New NPC form. On success it goes to the new NPC's page.
export async function createNpcAction(input: NpcInput): Promise<FormState> {
  const parsed = npcSchema.safeParse(input)
  if (!parsed.success) return { error: firstError(parsed.error) }

  const npc = await createNpc(parsed.data)

  revalidatePath('/npcs')
  redirect(`/npcs/${npc.id}`)
}

export async function updateNpcAction(input: UpdateNpcInput): Promise<FormState> {
  const parsed = updateNpcSchema.safeParse(input)
  if (!parsed.success) return { error: firstError(parsed.error) }

  await updateNpc(parsed.data.id, parsed.data.statBlock)

  revalidatePath('/npcs')
  revalidatePath(`/npcs/${parsed.data.id}`)
  revalidateCampaignPages()
  return NO_ERROR
}

export async function deleteNpcAction(id: string): Promise<FormState> {
  if (invalidId(id)) return { error: "That NPC doesn't exist" }

  await deleteNpc(id)

  revalidatePath('/npcs')
  revalidateCampaignPages()
  redirect('/npcs')
}

// Shares an NPC with the other GMs, or updates the copy this GM shared before.
// The NPC's page refreshes to show it's shared.
export async function shareNpcAction(id: string): Promise<ShareState> {
  if (invalidId(id)) return { error: "That NPC doesn't exist" }

  const result = await shareNpc(id)
  if (!result.ok) return { error: result.error }

  revalidatePath('/npcs/bestiary')
  revalidatePath(`/npcs/bestiary/${result.entry.id}`)
  revalidatePath(`/npcs/${id}`)
  return { error: null, replaced: result.replaced }
}

// Copies a bestiary entry into this GM's library, and opens the copy. The bestiary
// pages show how many GMs have copied it, so they're refreshed too.
export async function copyToLibraryAction(entryId: string): Promise<FormState> {
  if (invalidId(entryId)) return { error: "That entry doesn't exist" }

  const npc = await copyToLibrary(entryId)

  revalidatePath('/npcs')
  revalidatePath('/npcs/bestiary')
  revalidatePath(`/npcs/bestiary/${entryId}`)
  redirect(`/npcs/${npc.id}`)
}

export async function removeSharedEntryAction(entryId: string): Promise<FormState> {
  if (invalidId(entryId)) return { error: "That entry doesn't exist" }

  const result = await removeSharedEntry(entryId)
  if (!result.ok) return { error: result.error }

  revalidatePath('/npcs/bestiary')
  return NO_ERROR
}
