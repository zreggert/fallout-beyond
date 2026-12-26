'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { z } from 'zod'
import {
  changeMyCharacter,
  createDraft,
  deleteMyCharacter,
  finishCreation,
  respecCharacter,
  saveCreationStep,
} from '@/services/character-service'
import { shareEntry } from '@/services/catalog-service'
import type { CharacterResult } from '@/services/_types/character-service.types'
import {
  changeCharacterSchema,
  newCharacterSchema,
  saveStepSchema,
  type ChangeCharacterInput,
  type SaveStepInput,
} from './schema/character-actions.schema'

// What forms using useActionState get back. null means no error to show.
export type FormState = { error: string | null }

function firstError(error: z.ZodError): string {
  const issue = error.issues[0]
  return issue ? issue.message : 'Something in the form is invalid'
}

// Step 0 form: <form action={formAction}> with useActionState.
// On success it foes straight to the wizard.
export async function createCharacterAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const input = newCharacterSchema.safeParse({
    name: formData.get('name'),
    origin: formData.get('origin'),
  })
  if (!input.success) return { error: firstError(input.error) }

  const result = await createDraft(input.data.name, input.data.origin)
  if (!result.ok) return { error: result.error }

  revalidatePath('/characters')
  redirect(`/characters/${result.character.id}/create`)
}

// Wizard steps 0-4. Called from the wizard's Next button with the whole draft.
// Returns the saved character so the wizard can update its state.
export async function saveCreationStepAction(input: SaveStepInput): Promise<CharacterResult> {
  const parsed = saveStepSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) }

  const { id, step, ...draft } = parsed.data
  return saveCreationStep(id, step, draft)
}

// Review step's Finish button. Bind the id when using it:
// useActionState(finishCreationAction.bind(null, character.id), { error: null })
export async function finishCreationAction(id: string): Promise<FormState> {
  const result = await finishCreation(id)
  if (!result.ok) return { error: result.error }

  revalidatePath('/characters')
  redirect(`/characters/${id}`)
}

// The sheet's Respec button. On success it goes straight to the wizard, so
// only errors come back.
export async function respecCharacterAction(id: string): Promise<FormState> {
  const result = await respecCharacter(id)
  if (!result.ok) return { error: result.error }

  revalidatePath('/characters')
  revalidatePath(`/characters/${id}`)
  redirect(`/characters/${id}/create`)
}

// <form action={deleteCharacterAction.bind(null, character.id)}>
export async function deleteCharacterAction(id: string): Promise<void> {
  await deleteMyCharacter(id)

  revalidatePath('/characters')
  redirect('/characters')
}

// Play edits from the character sheet: tracker buttons, notes, gear.
// Call it with useTransition, e.g.
// changeCharacterAction({ id, change: { type: 'adjust', field: 'hpCurrent', amount: -3 } })
export async function changeCharacterAction(input: ChangeCharacterInput): Promise<CharacterResult> {
  const parsed = changeCharacterSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) }

  const { id, change, share } = parsed.data
  const result = await changeMyCharacter(id, change)
  if (!result.ok) return result

  // The sheet is saved first. If sharing fails, the entry is still on the
  // sheet, so the save counts as done and the error is only logged.
  if (share && change.type === 'addEntry') {
    try {
      await shareEntry(change)
    } catch (error) {
      console.error(error)
    }
  }

  revalidatePath(`/characters/${id}`)
  return result
}
