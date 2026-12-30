import 'server-only'
import type { AppSupabaseClient } from '@/lib/supabase/server'
import { NPC_REACTIONS, type NpcReaction } from '@/domain/rules/reference-data'
import { toStoredNpc } from '@/repositories/npc-repository'
import type {
  CampaignNpc,
  CampaignNpcOutcome,
  CampaignNpcSettings,
  CategoryOutcome,
  NpcCategory,
  NpcCategoryRow,
} from '@/repositories/_types/campaign-npc-repository.types'

const CATEGORY_COLUMNS = 'id, campaign_id, name'
// Each campaign NPC comes with its stat block from the library.
const CAMPAIGN_NPC_COLUMNS =
  'category_id, essential, reaction, created_at, npc:npcs (id, gm_id, data, created_at, updated_at)'

// Postgres's error codes for "this would break a unique constraint" (the NPC is
// already in the campaign, or the category name is taken) and "this points at a
// row that isn't there" (the category isn't one of this campaign's).
const UNIQUE_VIOLATION = '23505'
const FOREIGN_KEY_VIOLATION = '23503'

function toCategory(row: NpcCategoryRow): NpcCategory {
  return { id: row.id, campaignId: row.campaign_id, name: row.name }
}

// The database only allows the three reactions; this turns its text back into one.
function toReaction(value: string | null): NpcReaction | null {
  return NPC_REACTIONS.find((reaction) => reaction === value) ?? null
}

// camelCase settings -> snake_case columns. Fields left undefined aren't sent.
function toSettingsRow(settings: CampaignNpcSettings) {
  return {
    category_id: settings.categoryId,
    essential: settings.essential,
    reaction: settings.reaction,
  }
}

// The campaign's categories, in name order (ignoring capitals).
export async function listNpcCategories(
  supabase: AppSupabaseClient,
  campaignId: string,
): Promise<NpcCategory[]> {
  const { data, error } = await supabase
    .from('npc_categories')
    .select(CATEGORY_COLUMNS)
    .eq('campaign_id', campaignId)
    .order('name_key')

  if (error) {
    throw new Error(`Could not load the NPC categories: ${error.message}`, { cause: error })
  }

  return data.map(toCategory)
}

export async function insertNpcCategory(
  supabase: AppSupabaseClient,
  campaignId: string,
  name: string,
): Promise<CategoryOutcome> {
  const { data, error } = await supabase
    .from('npc_categories')
    .insert({ campaign_id: campaignId, name })
    .select(CATEGORY_COLUMNS)
    .single()

  if (error?.code === UNIQUE_VIOLATION) return { ok: false, reason: 'name-taken' }
  if (error) {
    throw new Error(`Could not add the category ${name}: ${error.message}`, { cause: error })
  }

  return { ok: true, category: toCategory(data) }
}

// Only renames a category of this campaign.
export async function updateNpcCategory(
  supabase: AppSupabaseClient,
  campaignId: string,
  id: string,
  name: string,
): Promise<CategoryOutcome> {
  const { data, error } = await supabase
    .from('npc_categories')
    .update({ name })
    .eq('campaign_id', campaignId)
    .eq('id', id)
    .select(CATEGORY_COLUMNS)
    .maybeSingle()

  if (error?.code === UNIQUE_VIOLATION) return { ok: false, reason: 'name-taken' }
  if (error) {
    throw new Error(`Could not rename category ${id}: ${error.message}`, { cause: error })
  }

  return data ? { ok: true, category: toCategory(data) } : { ok: false, reason: 'not-found' }
}

// Its NPCs stay in the campaign, uncategorised. Returns false if nothing was deleted.
export async function deleteNpcCategory(
  supabase: AppSupabaseClient,
  campaignId: string,
  id: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from('npc_categories')
    .delete()
    .eq('campaign_id', campaignId)
    .eq('id', id)
    .select('id')

  if (error) {
    throw new Error(`Could not delete category ${id}: ${error.message}`, { cause: error })
  }

  return data.length > 0
}

// The campaign's NPCs, oldest added first. Empty unless this user is the GM.
export async function listCampaignNpcs(
  supabase: AppSupabaseClient,
  campaignId: string,
): Promise<CampaignNpc[]> {
  const { data, error } = await supabase
    .from('campaign_npcs')
    .select(CAMPAIGN_NPC_COLUMNS)
    .eq('campaign_id', campaignId)
    .order('created_at')

  if (error) {
    throw new Error(`Could not load the campaign's NPCs: ${error.message}`, { cause: error })
  }

  return data.map((row) => ({
    npc: toStoredNpc(row.npc),
    categoryId: row.category_id,
    essential: row.essential,
    reaction: toReaction(row.reaction),
    addedAt: row.created_at,
  }))
}

export async function insertCampaignNpc(
  supabase: AppSupabaseClient,
  campaignId: string,
  npcId: string,
  settings: CampaignNpcSettings,
): Promise<CampaignNpcOutcome> {
  const { error } = await supabase
    .from('campaign_npcs')
    .insert({ campaign_id: campaignId, npc_id: npcId, ...toSettingsRow(settings) })

  if (error?.code === UNIQUE_VIOLATION) return { ok: false, reason: 'already-added' }
  if (error?.code === FOREIGN_KEY_VIOLATION) return { ok: false, reason: 'unknown-category' }
  if (error) {
    throw new Error(`Could not add NPC ${npcId} to the campaign: ${error.message}`, {
      cause: error,
    })
  }

  return { ok: true }
}

export async function updateCampaignNpc(
  supabase: AppSupabaseClient,
  campaignId: string,
  npcId: string,
  settings: CampaignNpcSettings,
): Promise<CampaignNpcOutcome> {
  const { data, error } = await supabase
    .from('campaign_npcs')
    .update(toSettingsRow(settings))
    .eq('campaign_id', campaignId)
    .eq('npc_id', npcId)
    .select('npc_id')

  if (error?.code === FOREIGN_KEY_VIOLATION) return { ok: false, reason: 'unknown-category' }
  if (error) {
    throw new Error(`Could not update NPC ${npcId} in the campaign: ${error.message}`, {
      cause: error,
    })
  }

  return data.length > 0 ? { ok: true } : { ok: false, reason: 'not-in-campaign' }
}

// Takes the NPC out of the campaign; it stays in the GM's library.
// Returns false if it wasn't in the campaign.
export async function deleteCampaignNpc(
  supabase: AppSupabaseClient,
  campaignId: string,
  npcId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from('campaign_npcs')
    .delete()
    .eq('campaign_id', campaignId)
    .eq('npc_id', npcId)
    .select('npc_id')

  if (error) {
    throw new Error(`Could not remove NPC ${npcId} from the campaign: ${error.message}`, {
      cause: error,
    })
  }

  return data.length > 0
}
