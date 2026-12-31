import 'server-only'
import type { AppSupabaseClient } from '@/lib/supabase/server'
import type {
  Campaign,
  CampaignRow,
  InvitePreview,
  InviteRow,
  JoinOutcome,
  RosterEntry,
  RosterRow,
} from '@/repositories/_types/campaign-repository.types'

const CAMPAIGN_COLUMNS = 'id, name, gm_id, invite_code, synopsis, created_at'

// The error codes the campaign functions raise (see the campaigns migration).
const INVALID_CODE = 'P0002'
const NOT_ALLOWED = 'P0001'
const RUNS_CAMPAIGN = 'P0003'

function toCampaign(row: CampaignRow): Campaign {
  return {
    id: row.id,
    name: row.name,
    gmId: row.gm_id,
    inviteCode: row.invite_code,
    synopsis: row.synopsis,
    createdAt: row.created_at,
  }
}

function toRosterEntry(row: RosterRow): RosterEntry {
  return {
    characterId: row.character_id,
    characterName: row.character_name,
    origin: row.origin,
    level: row.level,
    ownerId: row.owner_id,
    playerName: row.player_name,
  }
}

function toInvitePreview(row: InviteRow): InvitePreview {
  return { id: row.id, name: row.name, gmName: row.gm_name }
}

// Every campaign this user can see: the ones they run and the ones a character of
// theirs is in. Newest first.
export async function listCampaigns(supabase: AppSupabaseClient): Promise<Campaign[]> {
  const { data, error } = await supabase
    .from('campaigns')
    .select(CAMPAIGN_COLUMNS)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Could not list campaigns: ${error.message}`, { cause: error })
  }

  return data.map(toCampaign)
}

// Returns null if the campaign doesn't exist or this user can't see it.
export async function findCampaignById(
  supabase: AppSupabaseClient,
  id: string,
): Promise<Campaign | null> {
  const { data, error } = await supabase
    .from('campaigns')
    .select(CAMPAIGN_COLUMNS)
    .eq('id', id)
    .maybeSingle()

  if (error) {
    throw new Error(`Could not load campaign ${id}: ${error.message}`, { cause: error })
  }

  return data ? toCampaign(data) : null
}

// The new campaign's GM is whoever is logged in (the column's default).
export async function insertCampaign(
  supabase: AppSupabaseClient,
  fields: Pick<Campaign, 'name' | 'synopsis'>,
): Promise<Campaign> {
  const { data, error } = await supabase
    .from('campaigns')
    .insert({ name: fields.name, synopsis: fields.synopsis })
    .select(CAMPAIGN_COLUMNS)
    .single()

  if (error) {
    throw new Error(`Could not create campaign: ${error.message}`, { cause: error })
  }

  return toCampaign(data)
}

// Returns null if the campaign doesn't exist or this user isn't its GM.
export async function updateCampaign(
  supabase: AppSupabaseClient,
  id: string,
  changes: Partial<Pick<Campaign, 'name' | 'inviteCode' | 'synopsis'>>,
): Promise<Campaign | null> {
  const { data, error } = await supabase
    .from('campaigns')
    .update({ name: changes.name, invite_code: changes.inviteCode, synopsis: changes.synopsis })
    .eq('id', id)
    .select(CAMPAIGN_COLUMNS)
    .maybeSingle()

  if (error) {
    throw new Error(`Could not update campaign ${id}: ${error.message}`, { cause: error })
  }

  return data ? toCampaign(data) : null
}

// Returns false if nothing was deleted: it doesn't exist or this user isn't its GM.
// Its characters stay, out of any campaign.
export async function deleteCampaign(supabase: AppSupabaseClient, id: string): Promise<boolean> {
  const { data, error } = await supabase.from('campaigns').delete().eq('id', id).select('id')

  if (error) {
    throw new Error(`Could not delete campaign ${id}: ${error.message}`, { cause: error })
  }

  return data.length > 0
}

// The party list. Empty unless this user is the GM or a member.
export async function listRoster(
  supabase: AppSupabaseClient,
  campaignId: string,
): Promise<RosterEntry[]> {
  const { data, error } = await supabase.rpc('campaign_roster', { p_campaign_id: campaignId })

  if (error) {
    throw new Error(`Could not load the party for ${campaignId}: ${error.message}`, {
      cause: error,
    })
  }

  return data.map(toRosterEntry)
}

// Which campaign an invite code belongs to, or null for an unknown or replaced code.
export async function findInvite(
  supabase: AppSupabaseClient,
  code: string,
): Promise<InvitePreview | null> {
  const { data, error } = await supabase.rpc('campaign_by_invite', { p_code: code }).maybeSingle()

  if (error) {
    throw new Error(`Could not look up the invite: ${error.message}`, { cause: error })
  }

  return data ? toInvitePreview(data) : null
}

export async function joinCampaign(
  supabase: AppSupabaseClient,
  code: string,
  characterId: string,
): Promise<JoinOutcome> {
  const { data, error } = await supabase.rpc('join_campaign', {
    p_code: code,
    p_character_id: characterId,
  })

  if (error?.code === INVALID_CODE) return { ok: false, reason: 'invalid-code' }
  if (error?.code === NOT_ALLOWED) return { ok: false, reason: 'cannot-join' }
  if (error?.code === RUNS_CAMPAIGN) return { ok: false, reason: 'runs-campaign' }
  if (error) {
    throw new Error(`Could not join the campaign: ${error.message}`, { cause: error })
  }

  return { ok: true, campaignId: data }
}

// The player takes their own character out of its campaign. A plain update: the database
// lets owners clear campaign_id, only joining needs the code.
// Returns false if it isn't this user's character.
export async function leaveCampaign(
  supabase: AppSupabaseClient,
  characterId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from('characters')
    .update({ campaign_id: null })
    .eq('id', characterId)
    .select('id')

  if (error) {
    throw new Error(`Could not leave the campaign: ${error.message}`, { cause: error })
  }

  return data.length > 0
}

// The GM takes a character out of their campaign.
// Returns false if the character isn't in a campaign this user runs.
export async function removeFromCampaign(
  supabase: AppSupabaseClient,
  characterId: string,
): Promise<boolean> {
  const { error } = await supabase.rpc('remove_from_campaign', { p_character_id: characterId })

  if (error?.code === NOT_ALLOWED) return false
  if (error) {
    throw new Error(`Could not remove the character: ${error.message}`, { cause: error })
  }

  return true
}
