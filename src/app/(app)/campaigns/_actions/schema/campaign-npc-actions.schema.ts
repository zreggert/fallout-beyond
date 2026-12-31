import { z } from 'zod'
import { NPC_REACTIONS } from '@/domain/rules/reference-data'

// Anything sent to a Server Action comes from the browser and could be anything,
// so these check it before the service sees it.

const categoryName = z
  .string()
  .trim()
  .min(1, 'Give the category a name')
  .max(50, 'Keep the name to 50 characters')

// Which NPC in which campaign.
export const campaignNpcSchema = z.object({ campaignId: z.uuid(), npcId: z.uuid() })
export type CampaignNpcInput = z.input<typeof campaignNpcSchema>

// Adding an NPC or changing it in the campaign. Leave a field out to keep it as
// it is; null clears the category or reaction.
export const campaignNpcSettingsSchema = campaignNpcSchema.extend({
  categoryId: z.uuid().nullable().optional(),
  essential: z.boolean().optional(),
  reaction: z.enum(NPC_REACTIONS).nullable().optional(),
})
export type CampaignNpcSettingsInput = z.input<typeof campaignNpcSettingsSchema>

export const newNpcCategorySchema = z.object({ campaignId: z.uuid(), name: categoryName })
export type NewNpcCategoryInput = z.input<typeof newNpcCategorySchema>

export const renameNpcCategorySchema = z.object({
  campaignId: z.uuid(),
  categoryId: z.uuid(),
  name: categoryName,
})
export type RenameNpcCategoryInput = z.input<typeof renameNpcCategorySchema>

export const npcCategorySchema = z.object({ campaignId: z.uuid(), categoryId: z.uuid() })
export type NpcCategoryInput = z.input<typeof npcCategorySchema>
