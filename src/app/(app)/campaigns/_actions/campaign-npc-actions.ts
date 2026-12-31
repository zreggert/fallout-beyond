'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import {
  addNpcToCampaign,
  createNpcCategory,
  deleteNpcCategory,
  removeNpcFromCampaign,
  renameNpcCategory,
  updateCampaignNpc,
} from '@/services/campaign-npc-service'
import type { FormState } from './campaign-actions'
import {
  campaignNpcSchema,
  campaignNpcSettingsSchema,
  newNpcCategorySchema,
  npcCategorySchema,
  renameNpcCategorySchema,
  type CampaignNpcInput,
  type CampaignNpcSettingsInput,
  type NewNpcCategoryInput,
  type NpcCategoryInput,
  type RenameNpcCategoryInput,
} from './schema/campaign-npc-actions.schema'

const NO_ERROR: FormState = { error: null }

function firstError(error: z.ZodError): string {
  const issue = error.issues[0]
  return issue ? issue.message : 'Something in the form is invalid'
}

// The campaign's NPCs section, for its GM. Each of these refreshes the tab.

export async function addCampaignNpcAction(input: CampaignNpcSettingsInput): Promise<FormState> {
  const parsed = campaignNpcSettingsSchema.safeParse(input)
  if (!parsed.success) return { error: firstError(parsed.error) }
  const { campaignId, npcId, ...settings } = parsed.data

  const result = await addNpcToCampaign(campaignId, npcId, settings)
  if (!result.ok) return { error: result.error }

  revalidatePath(`/campaigns/${campaignId}/npcs`)
  return NO_ERROR
}

export async function updateCampaignNpcAction(input: CampaignNpcSettingsInput): Promise<FormState> {
  const parsed = campaignNpcSettingsSchema.safeParse(input)
  if (!parsed.success) return { error: firstError(parsed.error) }
  const { campaignId, npcId, ...settings } = parsed.data

  const result = await updateCampaignNpc(campaignId, npcId, settings)
  if (!result.ok) return { error: result.error }

  revalidatePath(`/campaigns/${campaignId}/npcs`)
  return NO_ERROR
}

export async function removeCampaignNpcAction(input: CampaignNpcInput): Promise<FormState> {
  const parsed = campaignNpcSchema.safeParse(input)
  if (!parsed.success) return { error: firstError(parsed.error) }

  const result = await removeNpcFromCampaign(parsed.data.campaignId, parsed.data.npcId)
  if (!result.ok) return { error: result.error }

  revalidatePath(`/campaigns/${parsed.data.campaignId}/npcs`)
  return NO_ERROR
}

export async function createNpcCategoryAction(input: NewNpcCategoryInput): Promise<FormState> {
  const parsed = newNpcCategorySchema.safeParse(input)
  if (!parsed.success) return { error: firstError(parsed.error) }

  const result = await createNpcCategory(parsed.data.campaignId, parsed.data.name)
  if (!result.ok) return { error: result.error }

  revalidatePath(`/campaigns/${parsed.data.campaignId}/npcs`)
  return NO_ERROR
}

export async function renameNpcCategoryAction(input: RenameNpcCategoryInput): Promise<FormState> {
  const parsed = renameNpcCategorySchema.safeParse(input)
  if (!parsed.success) return { error: firstError(parsed.error) }
  const { campaignId, categoryId, name } = parsed.data

  const result = await renameNpcCategory(campaignId, categoryId, name)
  if (!result.ok) return { error: result.error }

  revalidatePath(`/campaigns/${campaignId}/npcs`)
  return NO_ERROR
}

// Its NPCs stay in the campaign, uncategorised.
export async function deleteNpcCategoryAction(input: NpcCategoryInput): Promise<FormState> {
  const parsed = npcCategorySchema.safeParse(input)
  if (!parsed.success) return { error: firstError(parsed.error) }

  const result = await deleteNpcCategory(parsed.data.campaignId, parsed.data.categoryId)
  if (!result.ok) return { error: result.error }

  revalidatePath(`/campaigns/${parsed.data.campaignId}/npcs`)
  return NO_ERROR
}
