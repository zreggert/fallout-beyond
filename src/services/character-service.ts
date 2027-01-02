import 'server-only'
import { notFound } from 'next/navigation'
import { z } from 'zod'
import type { AppSupabaseClient } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import { findCampaignById } from '@/repositories/campaign-repository'
import {
  applyCharacterEdit,
  deleteCharacter,
  findCharacterById,
  insertCharacter,
  listCharactersByOwner,
  updateCharacter,
} from '@/repositories/character-repository'
import { findProfileById } from '@/repositories/profile-repository'
import type { Character, CharacterSummary } from '@/repositories/_types/character-repository.types'
import type { CharacterResult, SheetView } from '@/services/_types/character-service.types'
import { requireUser } from '@/services/auth-service'
import { getCatalog } from '@/services/catalog-service'
import {
  CREATION_STEPS,
  CreationDraft,
  createEmptySheet,
  firstCreationStep,
  isOriginId,
  originOrCustom,
  startingSkills,
  startingSpecial,
  validateNameAndOrigin,
  validateCreation,
  validateStep,
} from '@/domain/rules/character-creation'
import { maxHP, maxLuckPoints } from '@/domain/rules/derived-stats'
import { respecProblem, respecSheet } from '@/domain/rules/respec'
import { applyChange } from '@/domain/rules/sheet-changes'
import type { OriginId } from '@/domain/rules/reference-data'
import { traitEffects } from '@/domain/rules/traits'
import type { SheetChange } from '@/domain/schema/sheet-changes.schema'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'

const PERK_STEP = CREATION_STEPS.indexOf('Perk')
const REVIEW_STEP = CREATION_STEPS.length - 1

// One try, plus one retry if someone else saved in between.
const SAVE_ATTEMPTS = 2

const DEFAULT_PLAYER_NAME = 'Wastelander'

// Loads a character the current user owns, or shows the 404 page.
// A malformed id would make Postgres throw, so it's checked first.
async function loadOwnCharacter(
  supabase: AppSupabaseClient,
  userId: string,
  id: string,
): Promise<Character> {
  if (!z.uuid().safeParse(id).success) notFound()

  const character = await findCharacterById(supabase, id)
  if (!character || character.ownerId !== userId) notFound()

  return character
}

export async function listMyCharacters(): Promise<CharacterSummary[]> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  return listCharactersByOwner(supabase, user.id)
}

export async function getMyCharacter(id: string): Promise<Character> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  return loadOwnCharacter(supabase, user.id, id)
}

// The sheet page: for its owner, or read-only for the GM of the campaign it's in.
// Anyone else gets the 404 page, the same as a sheet that doesn't exist, so it doesn't
// give away that the character is there.
export async function getCharacterSheet(id: string): Promise<SheetView> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  if (!z.uuid().safeParse(id).success) notFound()

  const character = await findCharacterById(supabase, id)
  if (!character) notFound()
  if (character.ownerId === user.id) return { character, viewer: { role: 'owner' } }

  // The database only shows a GM the characters in their campaigns, but this checks
  // again so the page can't call someone the GM by mistake.
  const campaign = character.campaignId
    ? await findCampaignById(supabase, character.campaignId)
    : null
  if (!campaign || campaign.gmId !== user.id) notFound()

  const player = await findProfileById(supabase, character.ownerId)
  return {
    character,
    viewer: {
      role: 'gm',
      playerName: player?.displayName ?? DEFAULT_PLAYER_NAME,
      campaign: { id: campaign.id, name: campaign.name },
    },
  }
}

// The sheet with S.P.E.C.I.A.L. and skills back at the starting values for
// its origin and traits. Used whenever those change.
function withStartingValues(origin: OriginId, sheet: CharacterSheet): CharacterSheet {
  return { ...sheet, special: startingSpecial(origin, sheet), ...startingSkills(origin, sheet) }
}

// Wizard step 0. The row is created once the player has a name and origin,
// with S.P.E.C.I.A.L. and skills already set to the origin's starting values.
// If the origin has traits or attachments to choose, the wizard opens on the
// Origin step again so the player can choose them; otherwise it moves on.
export async function createDraft(name: string, origin: string): Promise<CharacterResult> {
  const supabase = await createClient()
  const user = await requireUser(supabase)

  const draft: CreationDraft = { name: name.trim(), origin, sheet: createEmptySheet() }
  const error = validateNameAndOrigin(draft)
  if (error || !isOriginId(origin)) return { ok: false, error: error ?? 'Choose an origin' }

  const character = await insertCharacter(supabase, {
    ownerId: user.id,
    name: draft.name,
    origin,
    creationStep: firstCreationStep(origin, draft.sheet),
    sheet: withStartingValues(origin, draft.sheet),
  })

  return { ok: true, character }
}

// Saves one wizard step. The wizard sends the whole draft (name, origin and sheet),
// and the step is only saved if its rules pass.
export async function saveCreationStep(
  id: string,
  step: number,
  draft: CreationDraft,
): Promise<CharacterResult> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  const character = await loadOwnCharacter(supabase, user.id, id)

  if (character.creationComplete) return { ok: false, error: 'This character is already finished' }
  if (step > character.creationStep) return { ok: false, error: 'Finish the earlier steps first' }

  // Name and origin are chosen on step 0. Later steps keep the saved ones.
  let next: CreationDraft =
    step === 0
      ? { ...draft, name: draft.name.trim() }
      : { ...draft, name: character.name, origin: character.origin }
  let nextStep = Math.min(Math.max(character.creationStep, step + 1), REVIEW_STEP)

  // A new origin or new trait choices change the S.P.E.C.I.A.L. limits and the
  // tags, so those choices start over.
  const traitsChanged =
    JSON.stringify([next.sheet.traitChoices, next.sheet.armAttachments]) !==
    JSON.stringify([character.sheet.traitChoices, character.sheet.armAttachments])
  if ((next.origin !== character.origin || traitsChanged) && isOriginId(next.origin)) {
    next = { ...next, sheet: withStartingValues(next.origin, next.sheet) }
    nextStep = 1
  }

  const perkList = step === PERK_STEP ? (await getCatalog()).perks : []
  const error = validateStep(step, next, perkList)
  if (error) return { ok: false, error }

  const updated = await updateCharacter(supabase, id, {
    name: next.name,
    origin: next.origin,
    sheet: next.sheet,
    creationStep: nextStep,
  })
  if (!updated) notFound()

  return { ok: true, character: updated }
}

// Checks every step again, then fills in the starting trackers and marks
// the character complete.
export async function finishCreation(id: string): Promise<CharacterResult> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  const character = await loadOwnCharacter(supabase, user.id, id)

  if (character.creationComplete) return { ok: false, error: 'This character is already finished' }

  const problem = validateCreation(character, (await getCatalog()).perks)
  if (problem) {
    return { ok: false, error: `${CREATION_STEPS[problem.step]}: ${problem.message}` }
  }

  const { special } = character.sheet
  const traits = traitEffects(originOrCustom(character.origin), character.sheet)
  const updated = await updateCharacter(supabase, id, {
    sheet: {
      ...character.sheet,
      hpCurrent: maxHP(special, character.level),
      // Gifted starts (and caps) Luck points 1 below the Luck attribute.
      luckCurrent: maxLuckPoints(special, traits),
    },
    creationStep: REVIEW_STEP,
    creationComplete: true,
  })
  if (!updated) notFound()

  return { ok: true, character: updated }
}

// Sends a finished character back to the creation wizard with its creation
// choices cleared (see respec.ts). Gear, caps, notes and trackers stay, and
// finishing the wizard again refills HP and Luck.
export async function respecCharacter(id: string): Promise<CharacterResult> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  const character = await loadOwnCharacter(supabase, user.id, id)

  if (!character.creationComplete)
    return { ok: false, error: 'This character is still in creation' }
  const problem = respecProblem(character.level)
  if (problem) return { ok: false, error: problem }

  const origin = originOrCustom(character.origin)
  const sheet = respecSheet(origin, character.sheet)
  const updated = await updateCharacter(supabase, id, {
    sheet,
    creationStep: firstCreationStep(origin, sheet),
    creationComplete: false,
  })
  if (!updated) notFound()

  return { ok: true, character: updated }
}

// Applies one play edit (damage, spending Luck, notes, gear) to the latest saved
// character. If someone else saved in between, it reloads and applies the
// change again on top of their edit, so neither edit is lost.
export async function changeMyCharacter(id: string, change: SheetChange): Promise<CharacterResult> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  // Only finishing an origin can add a perk, so other edits skip loading the list.
  const perkList = change.type === 'completeOrigin' ? (await getCatalog()).perks : []

  for (let attempt = 1; attempt <= SAVE_ATTEMPTS; attempt++) {
    const character = await loadOwnCharacter(supabase, user.id, id)
    if (!character.creationComplete) {
      return { ok: false, error: 'Finish creating this character first' }
    }

    const result = applyChange(
      {
        origin: character.origin,
        level: character.level,
        xp: character.xp,
        sheet: character.sheet,
      },
      change,
      perkList,
    )
    if (!result.ok) return result

    const { level, xp, sheet } = result.state
    const saved = await applyCharacterEdit(supabase, {
      id,
      expectedRevision: character.revision,
      level,
      xp,
      sheet,
      event: result.event,
    })
    if (saved) return { ok: true, character: saved }
  }

  return { ok: false, error: 'This character was changed by someone else. Try again.' }
}

export async function deleteMyCharacter(id: string): Promise<void> {
  const supabase = await createClient()
  const user = await requireUser(supabase)
  await loadOwnCharacter(supabase, user.id, id)

  const deleted = await deleteCharacter(supabase, id)
  if (!deleted) notFound()
}
