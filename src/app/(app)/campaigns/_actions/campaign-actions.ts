'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import {
  createCampaign,
  deleteCampaign,
  joinCampaign,
  leaveCampaign,
  removeFromCampaign,
  renameCampaign,
  replaceInviteLink,
  updateSynopsis,
} from '@/services/campaign-service'
import {
  campaignCharacterSchema,
  joinCampaignSchema,
  newCampaignSchema,
  renameCampaignSchema,
  synopsisSchema,
  type CampaignCharacterInput,
  type JoinCampaignInput,
  type RenameCampaignInput,
  type SynopsisInput,
} from './schema/campaign-actions.schema'

// What the campaign actions give back. null means no error to show. (The same shape
// as the character actions' FormState.)
export type FormState = { error: string | null }

const NO_ERROR: FormState = { error: null }

function firstError(error: z.ZodError): string {
  const issue = error.issues[0]
  return issue ? issue.message : 'Something in the form is invalid'
}

function invalidId(id: string): boolean {
  return !z.uuid().safeParse(id).success
}

// The name shows above every tab, so a rename refreshes them all. (With 'layout', the path
// is the layout file's, group included.)
function revalidateCampaignLayout() {
  revalidatePath('/(app)/campaigns/[campaignId]', 'layout')
}

// The New campaign form: <form action={formAction}> with useActionState.
// On success it goes straight to the new campaign's page.
export async function createCampaignAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const input = newCampaignSchema.safeParse({
    name: formData.get('name'),
    synopsis: formData.get('synopsis') ?? '',
  })
  if (!input.success) return { error: firstError(input.error) }

  const result = await createCampaign(input.data.name, input.data.synopsis)
  if (!result.ok) return { error: result.error }

  revalidatePath('/campaigns')
  redirect(`/campaigns/${result.campaign.id}`)
}

export async function renameCampaignAction(input: RenameCampaignInput): Promise<FormState> {
  const parsed = renameCampaignSchema.safeParse(input)
  if (!parsed.success) return { error: firstError(parsed.error) }

  const result = await renameCampaign(parsed.data.id, parsed.data.name)
  if (!result.ok) return { error: result.error }

  revalidatePath('/campaigns')
  revalidateCampaignLayout()
  return NO_ERROR
}

// The Overview tab's synopsis. An empty one clears it.
export async function updateSynopsisAction(input: SynopsisInput): Promise<FormState> {
  const parsed = synopsisSchema.safeParse(input)
  if (!parsed.success) return { error: firstError(parsed.error) }

  const result = await updateSynopsis(parsed.data.id, parsed.data.synopsis)
  if (!result.ok) return { error: result.error }

  revalidatePath(`/campaigns/${parsed.data.id}`)
  return NO_ERROR
}

// The GM's New link button. The old link stops working.
export async function replaceInviteLinkAction(id: string): Promise<FormState> {
  if (invalidId(id)) return { error: "That campaign doesn't exist" }

  const result = await replaceInviteLink(id)
  if (!result.ok) return { error: result.error }

  revalidatePath(`/campaigns/${id}`)
  return NO_ERROR
}

export async function deleteCampaignAction(id: string): Promise<FormState> {
  if (invalidId(id)) return { error: "That campaign doesn't exist" }

  const result = await deleteCampaign(id)
  if (!result.ok) return { error: result.error }

  revalidatePath('/campaigns')
  revalidatePath('/characters')
  redirect('/campaigns')
}

// The join page. On success it goes to the campaign's page.
export async function joinCampaignAction(input: JoinCampaignInput): Promise<FormState> {
  const parsed = joinCampaignSchema.safeParse(input)
  if (!parsed.success) return { error: firstError(parsed.error) }
  const result = await joinCampaign(parsed.data.code, parsed.data.characterId)
  if (!result.ok) return { error: result.error }

  revalidatePath('/campaigns')
  revalidatePath('/characters')
  redirect(`/campaigns/${result.campaignId}`)
}

// A player takes their character out. They may have no other character in the campaign,
// and then can't see its page, so this goes back to the list.
export async function leaveCampaignAction(input: CampaignCharacterInput): Promise<FormState> {
  const parsed = campaignCharacterSchema.safeParse(input)
  if (!parsed.success) return { error: firstError(parsed.error) }

  const result = await leaveCampaign(parsed.data.characterId)
  if (!result.ok) return { error: result.error }

  revalidatePath('/campaigns')
  revalidatePath(`/campaigns/${parsed.data.campaignId}/roster`)
  revalidatePath('/characters')
  redirect('/campaigns')
}

// The GM takes a character out of their campaign.
export async function removeFromCampaignAction(input: CampaignCharacterInput): Promise<FormState> {
  const parsed = campaignCharacterSchema.safeParse(input)
  if (!parsed.success) return { error: firstError(parsed.error) }

  const result = await removeFromCampaign(parsed.data.characterId)
  if (!result.ok) return { error: result.error }

  revalidatePath(`/campaigns/${parsed.data.campaignId}/roster`)
  return NO_ERROR
}
