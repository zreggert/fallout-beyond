import 'server-only'
import { notFound } from 'next/navigation'
import { z } from 'zod'
import type { AppSupabaseClient } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import {
  applyCharacterEdit,
  deleteCharacter,
  findCharacterById,
  insertCharacter,
  listCharactersByOwner,
  updateCharacter,
} from '@/repositories/character-repository'
import type { Character, CharacterSummary } from '@/repositories/_types/character-repository.types'
import type { CharacterResult } from '@/services/_types/character-service.types'
import { requireUser } from '@/services/auth-service'
import {
  CREATION_STEPS,
  CreationDraft,
  createEmptySheet,
  isOriginId,
  startingSpecial,
  validateCreation,
  validateStep,
} from '@/domain/rules/character-creation'
import { maxHP } from '@/domain/rules/derived-stats'
import { applyChange } from '@/domain/rules/sheet-changes'
import type { SheetChange } from '@/domain/schema/sheet-changes.schema'

const REVIEW_STEP = CREATION_STEPS.length - 1

// One try, plus one retry if someone else saved in between.
const SAVE_ATTEMPTS = 2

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

// Wizard step 0. The row is created once the player has a name and origin,
// with S.P.E.C.I.A.L. already set to the origin's starting values.
export async function createDraft(name: string, origin: string): Promise<CharacterResult> {
  const supabase = await createClient()
  const user = await requireUser(supabase)

  const draft: CreationDraft = { name: name.trim(), origin, sheet: createEmptySheet() }
  const error = validateStep(0, draft)
  if (error || !isOriginId(origin)) return { ok: false, error: error ?? 'Choose an origin' }

  const character = await insertCharacter(supabase, {
    ownerId: user.id,
    name: draft.name,
    origin,
    creationStep: 1,
    sheet: { ...draft.sheet, special: startingSpecial(origin) },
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

  // A new origin changes the S.P.E.C.I.A.L. limits, so those choices start over.
  if (next.origin !== character.origin && isOriginId(next.origin)) {
    next = { ...next, sheet: { ...next.sheet, special: startingSpecial(next.origin) } }
    nextStep = 1
  }

  const error = validateStep(step, next)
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

  const problem = validateCreation(character)
  if (problem) {
    return { ok: false, error: `${CREATION_STEPS[problem.step]}: ${problem.message}` }
  }

  const { special } = character.sheet
  const updated = await updateCharacter(supabase, id, {
    sheet: {
      ...character.sheet,
      hpCurrent: maxHP(special, character.level),
      luckCurrent: special.LCK,
    },
    creationStep: REVIEW_STEP,
    creationComplete: true,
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

  for (let attempt = 1; attempt <= SAVE_ATTEMPTS; attempt++) {
    const character = await loadOwnCharacter(supabase, user.id, id)
    if (!character.creationComplete) {
      return { ok: false, error: 'Finish creating this character first' }
    }

    const result = applyChange(
      { level: character.level, xp: character.xp, sheet: character.sheet },
      change,
    )
    if (!result.ok) return result

    const saved = await applyCharacterEdit(supabase, {
      id,
      expectedRevision: character.revision,
      ...result.state,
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
