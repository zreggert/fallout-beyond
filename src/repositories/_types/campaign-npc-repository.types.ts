import type { Tables } from '@/lib/supabase/types/database.types'
import type { NpcReaction } from '@/domain/rules/reference-data'
import type { StoredNpc } from '@/repositories/_types/npc-repository.types'

// A category the GM made up for one campaign's NPCs
export type NpcCategory = {
  id: string
  campaignId: string
  name: string
}
// An NPC from the GM's library, as it is in one campaign.
export type CampaignNpc = {
  npc: StoredNpc
  categoryId: string | null
  essential: boolean
  // null until the GM decides.
  reaction: NpcReaction | null
  addedAt: string
}

// What the GM can set for an NPC in a campaign. Fields left undefined stay as they are
// (or take the database's default when adding).
export type CampaignNpcSettings = {
  categoryId?: string | null
  essential?: boolean
  reaction?: NpcReaction | null
}

// Adding or changing an NPC in a campaign. 'unknown-category' means the category isn't
// one of this campaign's.
export type CampaignNpcOutcome =
  { ok: true } | { ok: false; reason: 'already-added' | 'not-in-campaign' | 'unknown-category' }

// Making or renaming a category. Names are unique per campaign, ignoring capitals.
export type CategoryOutcome =
  { ok: true; category: NpcCategory } | { ok: false; reason: 'name-taken' | 'not-found' }

export type NpcCategoryRow = Pick<Tables<'npc_categories'>, 'id' | 'campaign_id' | 'name'>
