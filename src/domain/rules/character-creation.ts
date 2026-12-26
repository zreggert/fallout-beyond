import {
  CREATION_RULES,
  ORIGINS,
  SKILL_NAMES,
  SPECIAL_KEYS,
  SPECIAL_NAMES,
  getOrigin,
  type OriginId,
  type SkillName,
  type SpecialKey,
} from './reference-data'
import { type CharacterSheet, characterSheetSchema } from '@/domain/schema/sheet.schema'

type Special = CharacterSheet['special']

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
    poisonDR: 0,
    locationHp: { Head: 0, Torso: 0, 'Left Arm': 0, 'Right Arm': 0, 'Left Leg': 0, 'Right Leg': 0 },
    weapons: [],
    armor: [],
    items: [],
    ammo: [],
    notes: '',
  })
}

// The lowest and highest an attribute can be set to during creation.
export function specialLimits(originId: OriginId, key: SpecialKey): { min: number; max: number } {
  const origin = getOrigin(originId)
  const bonus = origin.specialBonus[key] ?? 0
  return {
    min: CREATION_RULES.specialMin + bonus,
    max: origin.specialMax[key] ?? CREATION_RULES.specialMax,
  }
}

// Every attribute at the base value, plus the origin's bonus.
export function startingSpecial(originId: OriginId): Special {
  const origin = getOrigin(originId)
  const special = Object.fromEntries(
    SPECIAL_KEYS.map((key) => [key, CREATION_RULES.specialBase + (origin.specialBonus[key] ?? 0)]),
  )
  return characterSheetSchema.shape.special.parse(special)
}

// How many of the extra creation points are still unspent.
export function specialPointsLeft(originId: OriginId, special: Special): number {
  const start = startingSpecial(originId)
  const spent = SPECIAL_KEYS.reduce((total, key) => total + (special[key] - start[key]), 0)
  return CREATION_RULES.specialExtra - spent
}

// How many skills the character may tag: the normal 3, plus any extra
// from the origin or from the sheet's bonusTags.
export function tagsAllowed(originId: OriginId, sheet: CharacterSheet): number {
  return CREATION_RULES.tagCount + getOrigin(originId).bonusTags + sheet.bonusTags
}

// Skill ranks to spend at creation: skillPointsBase + INT.
export function skillPointsTotal(sheet: CharacterSheet): number {
  return CREATION_RULES.skillPointsBase + sheet.special.INT
}

// How many skill ranks are still unspent. Tag bonuses are free,
// so they're subtracted before counting what was spent.
export function skillPointsLeft(sheet: CharacterSheet): number {
  const totalRanks = SKILL_NAMES.reduce((total, name) => total + sheet.skills[name], 0)
  const freeRanks = sheet.tags.length * CREATION_RULES.tagBonus
  return skillPointsTotal(sheet) - (totalRanks - freeRanks)
}

// The lowest and highest a skill can be set to during creation.
// A tagged skill can't drop below its free bonus.
export function skillLimits(sheet: CharacterSheet, skill: SkillName): { min: number; max: number } {
  return {
    min: sheet.tags.includes(skill) ? CREATION_RULES.tagBonus : 0,
    max: CREATION_RULES.creationSkillMax,
  }
}

// Tag or untag a skill, adjusting its rank by the tag bonus.
// Returns a new sheet and leaves the original unchanged.
export function toggleTag(
  originId: OriginId,
  sheet: CharacterSheet,
  skill: SkillName,
): CharacterSheet {
  const rank = sheet.skills[skill]

  if (sheet.tags.includes(skill)) {
    return {
      ...sheet,
      tags: sheet.tags.filter((tag) => tag !== skill),
      skills: { ...sheet.skills, [skill]: Math.max(rank - CREATION_RULES.tagBonus, 0) },
    }
  }

  if (sheet.tags.length >= tagsAllowed(originId, sheet)) return sheet

  return {
    ...sheet,
    tags: [...sheet.tags, skill],
    skills: {
      ...sheet.skills,
      [skill]: Math.min(rank + CREATION_RULES.tagBonus, CREATION_RULES.creationSkillMax),
    },
  }
}

// The wizard's steps, in order. The index is what characters.creation_step stores.
export const CREATION_STEPS = [
  'Origin',
  'S.P.E.C.I.A.L.',
  'Skills',
  'Perk',
  'Gear',
  'Review',
] as const

// What the creation rules need to look at: the name and origin columns
// from the characters table, plus the sheet.
export type CreationDraft = {
  name: string
  origin: string | null
  sheet: CharacterSheet
}

// The origin column is plain text in the database. This checks that it's
// one of our origin ids, and tell TypeScript so.
export function isOriginId(value: string | null): value is OriginId {
  return ORIGINS.some((origin) => origin.id === value)
}

// Is this step complete? Returns null if so, or a message saying what's misisng.
export function validateStep(step: number, draft: CreationDraft): string | null {
  const { name, origin, sheet } = draft

  switch (step) {
    case 0: {
      if (name.trim() === '') return 'Give your character a name'
      if (!isOriginId(origin)) return 'Choose an origin'
      return null
    }
    case 1: {
      if (!isOriginId(origin)) return 'Choose an origin first'
      for (const key of SPECIAL_KEYS) {
        const { min, max } = specialLimits(origin, key)
        const value = sheet.special[key]
        if (value < min || value > max)
          return `${SPECIAL_NAMES[key]} must be between ${min} and ${max}`
      }
      const left = specialPointsLeft(origin, sheet.special)
      if (left > 0) return `Spend your remaining ${left} S.P.E.C.I.A.L. point(s)`
      if (left < 0) return `You've spent ${-left} S.P.E.C.I.A.L. point(s) too many`
      return null
    }
    case 2: {
      if (!isOriginId(origin)) return 'Choose an origin first'
      const allowed = tagsAllowed(origin, sheet)
      if (sheet.tags.length !== allowed) return `Tag exactly ${allowed} skills`
      for (const skill of SKILL_NAMES) {
        const { min, max } = skillLimits(sheet, skill)
        const rank = sheet.skills[skill]
        if (rank < min || rank > max) return `${skill} must be between ${min} and ${max}`
      }
      const left = skillPointsLeft(sheet)
      if (left > 0) return `Spend your remaining ${left} skill point(s)`
      if (left < 0) return `You've spent ${-left} skill point(s) too many`
      return null
    }
    case 3: {
      if (sheet.perks.length !== CREATION_RULES.startingPerks)
        return `Choose ${CREATION_RULES.startingPerks} perk`
      if (sheet.perks.some((perk) => perk.name.trim() === '')) return 'Give your perk a name'
      return null
    }
    case 4:
    case 5:
      return null

    default:
      return 'Unknown creation step'
  }
}

// Checks every step in order. Used before finidhing creation, so a draft
// can't skip a step. Returns the first problem found, or null.
export function validateCreation(draft: CreationDraft): { step: number; message: string } | null {
  for (let step = 0; step < CREATION_STEPS.length; step++) {
    const message = validateStep(step, draft)
    if (message) return { step, message }
  }
  return null
}
