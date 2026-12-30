import 'server-only'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import {
  deleteCampaignNpc,
  deleteNpcCategory as deleteNpcCategoryRow,
  insertCampaignNpc,
  insertNpcCategory,
  listCampaignNpcs,
  listNpcCategories,
  updateCampaignNpc as updateCampaignNpcRow,
  updateNpcCategory,
} from '@/repositories/campaign-npc-repository'
import { findNpcById } from '@/repositories/npc-repository'
import type {
  CampaignNpc,
  CampaignNpcOutcome,
  CampaignNpcSettings,
} from '@/repositories/_types/campaign-npc-repository.types'
import { requireUser } from '@/services/auth-service'
import { loadCampaignIRun } from '@/services/campaign-service'
import type { CampaignNpcList, CategoryResult, NpcDone } from '@/services/_types/npc-service.types'

// Only the campaign's GM sees or changes its NPCs. Players get no NPC list at
// all (the database shows them nothing either).
const NOT_GM = { ok: false, error: 'Only the GM can do that' } as const

const NPC_ERRORS = {
  'already-added': 'That NPC is already in this campaign',
  'not-in-campaign': "That NPC isn't in this campaign",
  'unknown-category': "That category isn't one of this campaign's",
} as const

function toDone(outcome: CampaignNpcOutcome): NpcDone {
  return outcome.ok ? outcome : { ok: false, error: NPC_ERRORS[outcome.reason] }
}

// Essential NPCs first, then by name.
function byImportanceThenName(a: CampaignNpc, b: CampaignNpc): number {
  if (a.essential !== b.essential) return a.essential ? -1 : 1
  return a.npc.statBlock.name.localeCompare(b.npc.statBlock.name)
}

// The campaign's NPCs and categories. Shows the 404 page to anyone but the GM.
export async function getCampaignNpcs(campaignId: string): Promise<CampaignNpcList> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!(await loadCampaignIRun(supabase, user.id, campaignId))) notFound()

  const [categories, npcs] = await Promise.all([
    listNpcCategories(supabase, campaignId),
    listCampaignNpcs(supabase, campaignId),
  ])
  return { categories, npcs: npcs.toSorted(byImportanceThenName) }
}

// Adds an NPC from this GM's library.
export async function addNpcToCampaign(
  campaignId: string,
  npcId: string,
  settings: CampaignNpcSettings,
): Promise<NpcDone> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!(await loadCampaignIRun(supabase, user.id, campaignId))) return NOT_GM
  if (!(await findNpcById(supabase, npcId))) {
    return { ok: false, error: "That NPC isn't in your library" }
  }

  return toDone(await insertCampaignNpc(supabase, campaignId, npcId, settings))
}

// Category, essential and reaction, for this campaign only.
export async function updateCampaignNpc(
  campaignId: string,
  npcId: string,
  settings: CampaignNpcSettings,
): Promise<NpcDone> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!(await loadCampaignIRun(supabase, user.id, campaignId))) return NOT_GM

  return toDone(await updateCampaignNpcRow(supabase, campaignId, npcId, settings))
}

// The NPC stays in the GM's library.
export async function removeNpcFromCampaign(campaignId: string, npcId: string): Promise<NpcDone> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!(await loadCampaignIRun(supabase, user.id, campaignId))) return NOT_GM

  if (!(await deleteCampaignNpc(supabase, campaignId, npcId))) {
    return { ok: false, error: NPC_ERRORS['not-in-campaign'] }
  }
  return { ok: true }
}

// The name is checked by the action's schema; this trims it again so the
// service is safe to call on its own.
export async function createNpcCategory(campaignId: string, name: string): Promise<CategoryResult> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!(await loadCampaignIRun(supabase, user.id, campaignId))) return NOT_GM

  const trimmed = name.trim()
  if (trimmed === '') return { ok: false, error: 'Give the category a name' }

  const outcome = await insertNpcCategory(supabase, campaignId, trimmed)
  if (outcome.ok) return outcome
  return { ok: false, error: `There's already a category called ${trimmed}` }
}

export async function renameNpcCategory(
  campaignId: string,
  categoryId: string,
  name: string,
): Promise<CategoryResult> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!(await loadCampaignIRun(supabase, user.id, campaignId))) return NOT_GM

  const trimmed = name.trim()
  if (trimmed === '') return { ok: false, error: 'Give the category a name' }

  const outcome = await updateNpcCategory(supabase, campaignId, categoryId, trimmed)
  if (outcome.ok) return outcome
  return {
    ok: false,
    error:
      outcome.reason === 'name-taken'
        ? `There's already a category called ${trimmed}`
        : "That category isn't one of this campaign's",
  }
}

// Its NPCs stay in the campaign, uncategorised.
export async function deleteNpcCategory(campaignId: string, categoryId: string): Promise<NpcDone> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!(await loadCampaignIRun(supabase, user.id, campaignId))) return NOT_GM

  if (!(await deleteNpcCategoryRow(supabase, campaignId, categoryId))) {
    return { ok: false, error: "That category isn't one of this campaign's" }
  }
  return { ok: true }
}
