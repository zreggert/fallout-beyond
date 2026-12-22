'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { CREATION_STEPS } from '@/domain/rules/character-creation'
import { characterSheetSchema } from '@/domain/rules/sheet-schema'
import {
  createDraft,
  deleteMyCharacter,
  finishCreation,
  saveCreationStep,
  type CharacterResult,
} from '@/services/character-service'

// What forms using useActionState get back. null means no error to show.
export type FormState = { error: string | null }

// Anything sent to a Server Action comes from the browser and could be anything,
// whatever the TypeScript types say. These schemas check it before the service sees it.
const newCharacterSchema = z.object({
  name: z.string().trim().min(1, 'Give your character a name').max(100),
  origin: z.string().min(1, 'Choose an origin'),
})

const saveStepSchema = z.object({
  id: z.uuid(),
  step: z
    .number()
    .int()
    .min(0)
    .max(CREATION_STEPS.length - 1),
  name: z.string().max(100),
  origin: z.string().nullable(),
  sheet: characterSheetSchema,
})

export type SaveStepInput = z.input<typeof saveStepSchema>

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

// <form action={deleteCharacterAction.bind(null, character.id)}>
export async function deleteCharacterAction(id: string): Promise<void> {
  await deleteMyCharacter(id)

  revalidatePath('/characters')
  redirect('/characters')
}
