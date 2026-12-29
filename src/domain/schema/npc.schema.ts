import { z } from 'zod'
import {
  ADVANCEMENT_RULES,
  CHARACTER_TIERS,
  CREATURE_ATTRIBUTES,
  CREATURE_SKILLS,
  CREATURE_TIERS,
  DAMAGE_TYPES,
  RANGES,
  SKILL_NAMES,
  SPECIAL_KEYS,
} from '@/domain/rules/reference-data'

// An NPC's stat block, laid out like the rulebook's entries. Numbers are stored as
// the GM types them (usually straight from the book), not worked out by the app:
// npc-stats.ts only suggests them. So the bounds here are loose; the book's own
// limits are warnings, not errors.
const count = z.number().int().min(0).max(9999)
const name = z.string().trim().min(1).max(100)
const shortText = z.string().trim().max(200)
const longText = z.string().max(5000)
// Body, Mind, and S.P.E.C.I.A.L. Leveling up can push them past the book's starting
// limits, so this only stops nonsense.
const attribute = z.number().int().min(1).max(20)
const skillRank = z.number().int().min(0).max(ADVANCEMENT_RULES.skillMax)

// One damage resistance value and where it applies, like "6 (All)" or "3 (Torso)".
// A creature's locations may not be the human ones, so it's text.
export const resistanceSchema = z.object({
  value: count,
  where: z.string().trim().min(1).max(100),
})

// One type of damage resistance: Immune, or one or more values. Most NPCs have a
// single "All"; armored ones list several locations.
export const damageResistanceSchema = z.union([
  z.literal('immune'),
  z.array(resistanceSchema).min(1).max(10),
])

// A special ability, or an inventory line. Inventory lines are often just a name
// ("Pipe Gun"), so the text can be empty.
export const namedTextSchema = z.object({
  name,
  text: longText.default(''),
})

// What every attack has, whatever kind of NPC makes it.
const attackFields = {
  name,
  // Target number. Usually attribute + skill, but stored as written.
  tn: count,
  // Combat dice.
  damage: count,
  damageType: z.enum(DAMAGE_TYPES),
  effects: shortText.default(''),
  qualities: shortText.default(''),
  // Melee attacks have no range or fire rate.
  range: z.enum(RANGES).nullable().default(null),
  fireRate: count.nullable().default(null),
}

export const creatureAttackSchema = z.object({
  ...attackFields,
  attribute: z.enum(CREATURE_ATTRIBUTES),
  skill: z.enum(CREATURE_SKILLS),
})

export const characterAttackSchema = z.object({
  ...attackFields,
  attribute: z.enum(SPECIAL_KEYS),
  skill: z.enum(SKILL_NAMES),
})

// The parts of the stat block every NPC has.
const commonFields = {
  name,
  level: z.number().int().min(1).max(50),
  // XP for defeating or overcoming them.
  xp: count,
  keywords: z.array(z.string().trim().min(1).max(50)).max(10).default([]),
  description: longText.default(''),
  hp: count,
  initiative: count,
  defense: count,
  resistances: z.record(z.enum(DAMAGE_TYPES), damageResistanceSchema),
  abilities: z.array(namedTextSchema).max(30).default([]),
  inventory: z.array(namedTextSchema).max(50).default([]),
  // The GM's own notes, never shown to players.
  notes: longText.default(''),
}

export const creatureSchema = z.object({
  ...commonFields,
  kind: z.literal('creature'),
  tier: z.enum(CREATURE_TIERS),
  body: attribute,
  mind: attribute,
  // Guns is null for creatures that can't make ranged attacks (the book's "-").
  // Melee and Guns are always tag skills, so tags aren't stored.
  skills: z.object({
    melee: skillRank,
    guns: skillRank.nullable(),
    other: skillRank,
  }),
  attacks: z.array(creatureAttackSchema).max(20).default([]),
})

export const npcCharacterSchema = z.object({
  ...commonFields,
  kind: z.literal('character'),
  tier: z.enum(CHARACTER_TIERS),
  special: z.record(z.enum(SPECIAL_KEYS), attribute),
  // Only the skills the NPC has; a missing skill is rank 0.
  skills: z.partialRecord(z.enum(SKILL_NAMES), skillRank),
  tags: z
    .array(z.enum(SKILL_NAMES))
    .refine((tags) => new Set(tags).size === tags.length, 'A skill can only be tagged once'),
  carryWeight: count,
  // Extra combat dice on melee attacks.
  meleeBonus: count,
  // Normal characters have no Luck points (the book's "-").
  luckPoints: count.nullable(),
  attacks: z.array(characterAttackSchema).max(20).default([]),
})

export const npcSchema = z.discriminatedUnion('kind', [creatureSchema, npcCharacterSchema])

export type Npc = z.infer<typeof npcSchema>
export type Creature = z.infer<typeof creatureSchema>
export type NpcCharacter = z.infer<typeof npcCharacterSchema>
export type CreatureAttack = z.infer<typeof creatureAttackSchema>
export type CharacterAttack = z.infer<typeof characterAttackSchema>
export type DamageResistance = z.infer<typeof damageResistanceSchema>
export type NamedText = z.infer<typeof namedTextSchema>
