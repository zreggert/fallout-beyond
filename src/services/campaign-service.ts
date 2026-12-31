import 'server-only'
import { notFound, redirect } from 'next/navigation'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import {
  deleteCampaign as deleteCampaignRow,
  findCampaignById,
  findInvite,
  insertCampaign,
  joinCampaign as joinCampaignRpc,
  leaveCampaign as leaveCampaignRow,
  listCampaigns,
  listRoster,
  removeFromCampaign as removeFromCampaignRpc,
  updateCampaign,
} from '@/repositories/campaign-repository'
import { findCharacterById, listCharactersByOwner } from '@/repositories/character-repository'
import { findProfileById } from '@/repositories/profile-repository'
import type { AppSupabaseClient } from '@/lib/supabase/server'
import type { Campaign } from '@/repositories/_types/campaign-repository.types'
import { requireUser } from '@/services/auth-service'
import type {
  CampaignDone,
  CampaignHeader,
  CampaignOverview,
  CampaignResult,
  CampaignRoster,
  JoinPage,
  JoinResult,
  MyCampaigns,
} from '@/services/_types/campaign-service.types'

const DEFAULT_PLAYER_NAME = 'Wastelander'

// A new invite code, in the same form the database makes them: a random UUID
// without its dashes.
function newInviteCode(): string {
  return crypto.randomUUID().replaceAll('-', '')
}

// Loads a campaign this user can see, or shows the 404 page. A malformed id
// would make Postgres throw, so it's checked first.
async function loadCampaign(supabase: AppSupabaseClient, id: string): Promise<Campaign> {
  if (!z.uuid().safeParse(id).success) notFound()

  const campaign = await findCampaignById(supabase, id)
  if (!campaign) notFound()

  return campaign
}

// Loads a campaign this user runs. Players can see the campaign, so they get an
// error instead of a 404. The campaign NPC service uses this too
export async function loadCampaignIRun(
  supabase: AppSupabaseClient,
  userId: string,
  id: string,
): Promise<Campaign | null> {
  const campaign = await loadCampaign(supabase, id)
  return campaign.gmId === userId ? campaign : null
}

const NOT_GM = { ok: false, error: 'Only the GM can do that' } as const

export async function listMyCampaigns(): Promise<MyCampaigns> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  const campaigns = await listCampaigns(supabase)

  return {
    running: campaigns.filter((campaign) => campaign.gmId === user.id),
    playing: campaigns.filter((campaign) => campaign.gmId !== user.id),
  }
}

// The campaign's layout, above every tab. Shows the 404 page to anyone who isn't its
// GM or a player in it.
export async function getCampaignHeader(id: string): Promise<CampaignHeader> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  const campaign = await loadCampaign(supabase, id)
  const gm = await findProfileById(supabase, campaign.gmId)

  return {
    id: campaign.id,
    name: campaign.name,
    gmName: gm?.displayName ?? DEFAULT_PLAYER_NAME,
    isGm: campaign.gmId === user.id,
  }
}

export async function getCampaignOverview(id: string): Promise<CampaignOverview> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  const campaign = await loadCampaign(supabase, id)
  const isGm = campaign.gmId === user.id

  return {
    id: campaign.id,
    name: campaign.name,
    synopsis: campaign.synopsis,
    isGm,
    inviteCode: isGm ? campaign.inviteCode : null,
  }
}

export async function getCampaignRoster(id: string): Promise<CampaignRoster> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  const campaign = await loadCampaign(supabase, id)

  return {
    id: campaign.id,
    isGm: campaign.gmId === user.id,
    roster: await listRoster(supabase, campaign.id),
    myUserId: user.id,
  }
}

// For the GM-only tabs: the 404 page for players, as for a campaign they can't see.
export async function requireCampaignIRun(id: string): Promise<void> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!(await loadCampaignIRun(supabase, user.id, id))) notFound()
}

// The name is checked by the action's schema; this trims it again so the service
// is safe to call on its own.
export async function createCampaign(name: string, synopsis: string): Promise<CampaignResult> {
  const supabase = await createClient()
  await requireUser(supabase)

  const trimmed = name.trim()
  if (trimmed === '') return { ok: false, error: 'Give your campaign a name' }

  return {
    ok: true,
    campaign: await insertCampaign(supabase, { name: trimmed, synopsis: synopsis.trim() }),
  }
}

export async function renameCampaign(id: string, name: string): Promise<CampaignResult> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!(await loadCampaignIRun(supabase, user.id, id))) return NOT_GM

  const trimmed = name.trim()
  if (trimmed === '') return { ok: false, error: 'Give your campaign a name' }

  const updated = await updateCampaign(supabase, id, { name: trimmed })
  if (!updated) notFound()
  return { ok: true, campaign: updated }
}

// An empty synopsis clears it.
export async function updateSynopsis(id: string, synopsis: string): Promise<CampaignResult> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!(await loadCampaignIRun(supabase, user.id, id))) return NOT_GM

  const updated = await updateCampaign(supabase, id, { synopsis: synopsis.trim() })
  if (!updated) notFound()
  return { ok: true, campaign: updated }
}
// A new invite link. The old one stops working straight away; players already in
// the campaign stay in it.
export async function replaceInviteLink(id: string): Promise<CampaignResult> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!(await loadCampaignIRun(supabase, user.id, id))) return NOT_GM

  const updated = await updateCampaign(supabase, id, { inviteCode: newInviteCode() })
  if (!updated) notFound()
  return { ok: true, campaign: updated }
}

// The campaign goes; its characters stay, out of any campaign.
export async function deleteCampaign(id: string): Promise<CampaignDone> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!(await loadCampaignIRun(supabase, user.id, id))) return NOT_GM

  if (!(await deleteCampaignRow(supabase, id))) notFound()
  return { ok: true }
}

// The join page. Returns null for an unknown or replaced code,
// so the page can say the link no longer works.
export async function getJoinPage(code: string): Promise<JoinPage | null> {
  const supabase = await createClient()
  const user = await requireUser(supabase)

  const invite = await findInvite(supabase, code)
  if (!invite) return null

  // The database only lets you load a campaign you run or have a character in,
  // so finding it means you're already part of it. The GM's own characters can't join,
  // so a GM opening their own link goes to the campaign.
  const [characters, campaign] = await Promise.all([
    listCharactersByOwner(supabase, user.id),
    findCampaignById(supabase, invite.id),
  ])

  if (campaign?.gmId === user.id) redirect(`/campaigns/${campaign.id}`)
  return {
    invite,
    alreadyIn: campaign !== null,
    characters: characters.filter(
      (character) => character.creationComplete && character.campaignId === null,
    ),
  }
}

const JOIN_ERRORS = {
  'invalid-code': 'This invite link no longer works. Ask your GM for a new one.',
  'cannot-join':
    "That character can't join: it must be yours, finished, and not in another campaign.",
  'runs-campaign': "You run this campaign, so your characters can't join it.",
} as const

export async function joinCampaign(code: string, characterId: string): Promise<JoinResult> {
  const supabase = await createClient()
  await requireUser(supabase)

  const outcome = await joinCampaignRpc(supabase, code, characterId)
  if (outcome.ok) return outcome
  return { ok: false, error: JOIN_ERRORS[outcome.reason] }
}

// The player takes their own character out of the campaign.
export async function leaveCampaign(characterId: string): Promise<CampaignDone> {
  const supabase = await createClient()
  const user = await requireUser(supabase)

  const character = await findCharacterById(supabase, characterId)
  if (!character || character.ownerId !== user.id) {
    return { ok: false, error: "That isn't your character" }
  }
  if (!character.campaignId) return { ok: false, error: "That character isn't in a campaign" }

  if (!(await leaveCampaignRow(supabase, characterId))) notFound()
  return { ok: true }
}

// The GM takes a character out of their campaign.
export async function removeFromCampaign(characterId: string): Promise<CampaignDone> {
  const supabase = await createClient()
  await requireUser(supabase)

  if (!(await removeFromCampaignRpc(supabase, characterId))) return NOT_GM
  return { ok: true }
}
