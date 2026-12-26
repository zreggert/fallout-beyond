import { z } from 'zod'
import { CREATION_STEPS } from '@/domain/rules/character-creation'
import { characterSheetSchema } from '@/domain/schema/sheet.schema'
import { sheetChangeSchema } from '@/domain/schema/sheet-changes.schema'

// Anything sent to a Server Action comes from the browser and could be anything,
// whatever the TypeScript types say. These schemas check it before the service sees it.
export const newCharacterSchema = z.object({
  name: z.string().trim().min(1, 'Give your character a name').max(100),
  origin: z.string().min(1, 'Choose an origin'),
})

export const saveStepSchema = z.object({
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

export const changeCharacterSchema = z.object({
  id: z.uuid(),
  change: sheetChangeSchema,
  // Also share a new weapon, armor, gear or ammo entry with the group. Only
  // addEntry changes are shared; for anything else it's ignored.
  share: z.boolean().default(false),
})

export type ChangeCharacterInput = z.input<typeof changeCharacterSchema>
