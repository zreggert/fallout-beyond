import { z } from 'zod'
import {
  ammoSchema,
  armorSchema,
  itemSchema,
  perkSchema,
  traitChoiceSchema,
  weaponSchema,
} from './sheet.schema'
import { LOCATION_NAMES, SKILL_NAMES, TEXT_LIMITS } from '../rules/reference-data'
import { ARM_ATTACHMENTS } from '../rules/traits'

// The edits a player can make during play. Anything not listed here, like
// changing S.P.E.C.I.A.L. or level, can't be sent at all. applyChange in
// sheet-changes.ts carries them out.
export const ADJUSTABLE_FIELDS = [
  'hpCurrent',
  'luckCurrent',
  'rads',
  'caps',
  'xp',
  'poisonDR',
] as const
export type AdjustableField = (typeof ADJUSTABLE_FIELDS)[number]

const amount = z
  .number()
  .int()
  .min(-1_000_000)
  .max(1_000_000)
  .refine((value) => value !== 0, 'Amount cannot be 0')

// Add, update, and remove have one option per list, so `entry` is checked
// with the right schema: a weapon can't be added to the armor list.
const addEntrySchema = z.discriminatedUnion('list', [
  z.object({ type: z.literal('addEntry'), list: z.literal('weapons'), entry: weaponSchema }),
  z.object({ type: z.literal('addEntry'), list: z.literal('armor'), entry: armorSchema }),
  z.object({ type: z.literal('addEntry'), list: z.literal('items'), entry: itemSchema }),
  z.object({ type: z.literal('addEntry'), list: z.literal('ammo'), entry: ammoSchema }),
])

const updateEntrySchema = z.discriminatedUnion('list', [
  z.object({ type: z.literal('updateEntry'), list: z.literal('weapons'), entry: weaponSchema }),
  z.object({ type: z.literal('updateEntry'), list: z.literal('armor'), entry: armorSchema }),
  z.object({ type: z.literal('updateEntry'), list: z.literal('items'), entry: itemSchema }),
  z.object({ type: z.literal('updateEntry'), list: z.literal('ammo'), entry: ammoSchema }),
])

export const sheetChangeSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('adjust'), field: z.enum(ADJUSTABLE_FIELDS), amount }),
  z.object({ type: z.literal('adjustLocationHp'), location: z.enum(LOCATION_NAMES), amount }),
  z.object({ type: z.literal('setNotes'), notes: z.string().max(TEXT_LIMITS.notes) }),
  z.object({
    type: z.literal('setPerkNotes'),
    perkId: z.uuid(),
    notes: z.string().max(TEXT_LIMITS.perkNotes),
  }),
  addEntrySchema,
  updateEntrySchema,
  // Spending or picking up ammo and items during play. Only the quantity changes,
  // so two people adjusting the same entry at once both count.
  z.object({
    type: z.literal('adjustQuantity'),
    list: z.enum(['items', 'ammo']),
    id: z.uuid(),
    amount,
  }),
  z.object({ type: z.literal('setEquipped'), id: z.uuid(), equipped: z.boolean() }),
  z.object({
    type: z.literal('removeEntry'),
    list: z.enum(['weapons', 'armor', 'items', 'ammo']),
    id: z.uuid(),
  }),
  // A one-time catch-up for characters finished before origin traits existed:
  // the trait choices and attachments their origin now asks for, the tag
  // skills they're owed, and a Survivor's extra perk. origin-completion.ts
  // checks it and refuses it once the origin is complete.
  z.object({
    type: z.literal('completeOrigin'),
    traitChoices: z.array(traitChoiceSchema).max(2),
    armAttachments: z.array(z.enum(ARM_ATTACHMENTS)).max(3),
    newTags: z.array(z.enum(SKILL_NAMES)).max(3),
    extraPerk: perkSchema.pick({ id: true, name: true, notes: true }).nullable(),
  }),
])

export type SheetChange = z.infer<typeof sheetChangeSchema>
