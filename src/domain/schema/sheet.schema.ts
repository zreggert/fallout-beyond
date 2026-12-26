import { z } from 'zod'
import {
  ADVANCEMENT_RULES,
  DAMAGE_TYPES,
  LOCATION_NAMES,
  RANGES,
  SKILL_NAMES,
  SPECIAL_KEYS,
} from '@/domain/rules/reference-data'
import { ARM_ATTACHMENTS, TRAIT_IDS } from '@/domain/rules/traits'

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

export const ammoSchema = z.object({
  id: entryId,
  caliber: shortText,
  quantity: nonNegativeInt,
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

// A trait the player chose (Survivor and Vault Dweller choose theirs). For
// Gifted, `attributes` holds the two attributes it raises.
export const traitChoiceSchema = z.object({
  id: z.enum(TRAIT_IDS),
  attributes: z.array(z.enum(SPECIAL_KEYS)).max(2).default([]),
})

// Current HP for each hit location. Mostly used by robots and power armor pieces.
const locationHpSchema = z.record(z.enum(LOCATION_NAMES), nonNegativeInt)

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
  // Added after the first characters were saved. When an older sheet without
  // them is read, the defaults fill them in.
  poisonDR: nonNegativeInt.default(0),
  locationHp: locationHpSchema.default(() =>
    locationHpSchema.parse(Object.fromEntries(LOCATION_NAMES.map((name) => [name, 0]))),
  ),
  // Inventory
  weapons: z.array(weaponSchema),
  armor: z.array(armorSchema),
  items: z.array(itemSchema),
  // Added after the first characters were saved, like poisonDR above.
  ammo: z.array(ammoSchema).default([]),
  notes: z.string().max(200000),
  // Added for origin traits, like poisonDR above. Only chosen traits are
  // stored; an origin's fixed trait comes from the origin itself.
  traitChoices: z.array(traitChoiceSchema).max(2).default([]),
  armAttachments: z
    .array(z.enum(ARM_ATTACHMENTS))
    .max(3)
    .refine((list) => new Set(list).size === list.length, 'Each attachment can only be chosen once')
    .default([]),
})

export type CharacterSheet = z.infer<typeof characterSheetSchema>
export type Perk = z.infer<typeof perkSchema>
export type Weapon = z.infer<typeof weaponSchema>
export type Armor = z.infer<typeof armorSchema>
export type Item = z.infer<typeof itemSchema>
export type Ammo = z.infer<typeof ammoSchema>
export type TraitChoice = z.infer<typeof traitChoiceSchema>
