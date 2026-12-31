import { z } from 'zod'

// Anything sent to a Server Action comes from the browser and could be anything,
// so these check it before the service sees it.

const campaignName = z
  .string()
  .trim()
  .min(1, 'Give your campaign a name')
  .max(100, 'Keep the name to 100 characters')

// Optional: an empty synopsis is fine.
const synopsis = z.string().trim().max(5000, 'Keep the synopsis to 5000 characters')

export const newCampaignSchema = z.object({ name: campaignName, synopsis })

export const renameCampaignSchema = z.object({ id: z.uuid(), name: campaignName })
export type RenameCampaignInput = z.input<typeof renameCampaignSchema>

export const synopsisSchema = z.object({ id: z.uuid(), synopsis })
export type SynopsisInput = z.input<typeof synopsisSchema>

// Invite codes are 32 hex characters (a UUID without its dashes), so anything else
// can be turned away without asking the database.
export const inviteCodeSchema = z
  .string()
  .regex(/^[0-9a-f]{32}$/, "This invite link isn't valid. Ask your GM for a new one.")

export const joinCampaignSchema = z.object({ code: inviteCodeSchema, characterId: z.uuid() })
export type JoinCampaignInput = z.input<typeof joinCampaignSchema>

// Leaving or removing: which character, and the campaign page to refresh.
export const campaignCharacterSchema = z.object({ campaignId: z.uuid(), characterId: z.uuid() })
export type CampaignCharacterInput = z.input<typeof campaignCharacterSchema>
