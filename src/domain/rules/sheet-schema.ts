import { z } from 'zod'
import {
  ADVANCEMENT_RULES,
  CREATION_RULES,
  DAMAGE_TYPES,
  LOCATION_NAMES,
  RANGES,
  SKILL_NAMES,
  SPECIAL_KEYS,
} from './reference-data'

const nonNegativeInt = z.number().int().min(0)
const shortText = z.string().max(200)
const longText = z.string().max(5000)

const entryId = z.uuid()

export const perkSchema = z.object({
  id: entryId,
  name: z.string().trim().min(1).max(100),
  rank: z.number().int().min(1),
  notes: longText,
  levelTaken: z.number().int().min(1),
})

export const weaponSchema = z.object({
  id: entryId,
  name: shortText,
  skill: z.enum(SKILL_NAMES).nullable(),
  damage: nonNegativeInt,
  damageType: z.enum(DAMAGE_TYPES),
  effects: shortText,
  fireRate: nonNegativeInt,
  range: z.enum(RANGES).nullable(),
  qualities: shortText,
  ammo: shortText,
  weight: z.number().min(0),
})

export const armorSchema = z.object({
  id: entryId,
  name: shortText,
  location: z.union([z.enum(LOCATION_NAMES), z.literal('All')]),
  physicalDR: nonNegativeInt,
  energyDR: nonNegativeInt,
  radiationDR: nonNegativeInt,
  weight: z.number().min(0),
  equipped: z.boolean(),
})

export const itemSchema = z.object({
  id: entryId,
  name: shortText,
  quantity: nonNegativeInt,
  weight: z.number().min(0),
  notes: shortText,
})

export const characterSheetSchema = z.object({
  version: z.literal(1),
  // Concept & origin details (name and origin themselves are table columns)
  concept: shortText,
  trait: longText,
  bonusTags: z.number().int().min(0).max(5),
  // Attributes & skills. Loose bounds here; the real limits live in creation.ts.
  special: z.record(z.enum(SPECIAL_KEYS), z.number().int().min(1).max(12)),
  tags: z
    .array(z.enum(SKILL_NAMES))
    .refine((tags) => new Set(tags).size === tags.length, 'A skill can only be tagged once'),
  skills: z.record(z.enum(SKILL_NAMES), z.number().int().min(0).max(ADVANCEMENT_RULES.skillMax)),
  perks: z.array(perkSchema),
  // Play trackers
  hpCurrent: nonNegativeInt,
  rads: nonNegativeInt,
  luckCurrent: nonNegativeInt,
  caps: nonNegativeInt,
  // Inventory
  weapons: z.array(weaponSchema),
  armor: z.array(armorSchema),
  items: z.array(itemSchema),
  notes: z.string().max(200000),
})

export type CharacterSheet = z.infer<typeof characterSheetSchema>
export type Perk = z.infer<typeof perkSchema>
export type Weapon = z.infer<typeof weaponSchema>
export type Armor = z.infer<typeof armorSchema>
export type Item = z.infer<typeof itemSchema>

// A complete, valid sheet for a brand new draft. Running it through the schema
// means TypeScript and Zod both confirm it's correct, with no type casts.

export function createEmptySheet(): CharacterSheet {
  return characterSheetSchema.parse({
    version: 1,
    concept: '',
    trait: '',
    bonusTags: 0,
    special: Object.fromEntries(SPECIAL_KEYS.map((key) => [key, CREATION_RULES.specialBase])),
    tags: [],
    skills: Object.fromEntries(SKILL_NAMES.map((name) => [name, 0])),
    perks: [],
    hpCurrent: 0,
    rads: 0,
    luckCurrent: 0,
    caps: 0,
    weapons: [],
    armor: [],
    items: [],
    notes: '',
  })
}
