import { CREATION_LEVEL, perkProblem } from './perks'
import {
  CREATION_RULES,
  ORIGINS,
  SKILL_NAMES,
  SPECIAL_KEYS,
  SPECIAL_NAMES,
  type OriginId,
  type SkillName,
  type SpecialKey,
} from './reference-data'
import { traitEffects, validateTraitChoices } from './traits'
import type { PerkTemplate } from '../schema/catalog.schema'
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

// The lowest and highest an attribute can be set to during creation. Trait
// bonuses (Forced Evolution, Gifted) raise the lowest; some traits change the
// highest.
export function specialLimits(
  originId: OriginId,
  sheet: CharacterSheet,
  key: SpecialKey,
): { min: number; max: number } {
  const effects = traitEffects(originId, sheet)
  return {
    min: CREATION_RULES.specialMin + effects.specialBonus[key],
    max: effects.specialMax[key] ?? CREATION_RULES.specialMax,
  }
}

// Every attribute at the base value, plus the traits' bonuses.
export function startingSpecial(originId: OriginId, sheet: CharacterSheet): Special {
  const { specialBonus } = traitEffects(originId, sheet)
  const special = Object.fromEntries(
    SPECIAL_KEYS.map((key) => [key, CREATION_RULES.specialBase + specialBonus[key]]),
  )
  return characterSheetSchema.shape.special.parse(special)
}

// How many of the extra creation points are still unspent.
export function specialPointsLeft(originId: OriginId, sheet: CharacterSheet): number {
  const start = startingSpecial(originId, sheet)
  const spent = SPECIAL_KEYS.reduce((total, key) => total + (sheet.special[key] - start[key]), 0)
  return CREATION_RULES.specialExtra - spent
}

// The wizard step a draft opens on: the Origin step if its origin still has
// traits or attachments to choose, otherwise S.P.E.C.I.A.L.
export function firstCreationStep(originId: OriginId, sheet: CharacterSheet): number {
  return validateTraitChoices(originId, sheet) ? 0 : 1
}

// The tags and ranks the Skills step starts from: only the tags a trait gives
// automatically (like a Ghoul's Survival), each with its free ranks.
export function startingSkills(
  originId: OriginId,
  sheet: CharacterSheet,
): Pick<CharacterSheet, 'tags' | 'skills'> {
  const { autoTags } = traitEffects(originId, sheet)
  const skills = Object.fromEntries(
    SKILL_NAMES.map((name) => [name, autoTags.includes(name) ? CREATION_RULES.tagBonus : 0]),
  )
  return { tags: [...autoTags], skills: characterSheetSchema.shape.skills.parse(skills) }
}

// How many skills the character may tag: the normal 3, plus every extra tag
// from traits (free, limited and automatic) and the sheet's bonusTags.
export function tagsAllowed(originId: OriginId, sheet: CharacterSheet): number {
  const effects = traitEffects(originId, sheet)
  return (
    CREATION_RULES.tagCount +
    effects.extraTags +
    effects.limitedTags.length +
    effects.autoTags.length +
    sheet.bonusTags
  )
}

// Perks chosen at creation: 1, or 2 for a Survivor who took one trait.
export function perksRequired(originId: OriginId, sheet: CharacterSheet): number {
  return CREATION_RULES.startingPerks + traitEffects(originId, sheet).extraPerks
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

// The lowest and highest a skill can be set to during creation. A tagged
// skill can't drop below its free bonus, and a skill the character can't use
// (Mister Handy without the Pincer) can't have ranks at all.
export function skillLimits(
  originId: OriginId,
  sheet: CharacterSheet,
  skill: SkillName,
): { min: number; max: number } {
  const blocked = traitEffects(originId, sheet).blockedSkills.includes(skill)
  return {
    min: sheet.tags.includes(skill) ? CREATION_RULES.tagBonus : 0,
    max: blocked ? 0 : CREATION_RULES.creationSkillMax,
  }
}

// Tag or untag a skill, adjusting its rank by the tag bonus. A tag a trait
// gives automatically can't be removed. Returns a new sheet and leaves the
// original unchanged.
export function toggleTag(
  originId: OriginId,
  sheet: CharacterSheet,
  skill: SkillName,
): CharacterSheet {
  const rank = sheet.skills[skill]

  if (sheet.tags.includes(skill)) {
    if (traitEffects(originId, sheet).autoTags.includes(skill)) return sheet
    return {
      ...sheet,
      tags: sheet.tags.filter((tag) => tag !== skill),
      skills: { ...sheet.skills, [skill]: Math.max(rank - CREATION_RULES.tagBonus, 0) },
    }
  }

  if (sheet.tags.length >= tagsAllowed(originId, sheet)) return sheet
  if (traitEffects(originId, sheet).blockedSkills.includes(skill)) return sheet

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

// A saved origin as an OriginId. A missing or unknown one counts as Custom,
// which has no traits, so the normal rules apply.
export function originOrCustom(origin: string | null): OriginId {
  return isOriginId(origin) ? origin : 'custom'
}

// The part of step 0 a new draft needs before its row is created.
export function validateNameAndOrigin(draft: CreationDraft): string | null {
  if (draft.name.trim() === '') return 'Give your character a name'
  if (!isOriginId(draft.origin)) return 'Choose an origin'
  return null
}

// Is this step complete? Returns null if so, or a message saying what's misisng.
// The Perk step needs the perk list; without it, no perk is allowed.
export function validateStep(
  step: number,
  draft: CreationDraft,
  perkList: PerkTemplate[] = [],
): string | null {
  const { origin, sheet } = draft

  switch (step) {
    case 0: {
      const problem = validateNameAndOrigin(draft)
      if (problem || !isOriginId(origin)) return problem
      return validateTraitChoices(origin, sheet)
    }
    case 1: {
      if (!isOriginId(origin)) return 'Choose an origin first'
      for (const key of SPECIAL_KEYS) {
        const { min, max } = specialLimits(origin, sheet, key)
        const value = sheet.special[key]
        if (value < min || value > max)
          return `${SPECIAL_NAMES[key]} must be between ${min} and ${max}`
      }
      const left = specialPointsLeft(origin, sheet)
      if (left > 0) return `Spend your remaining ${left} S.P.E.C.I.A.L. point(s)`
      if (left < 0) return `You've spent ${-left} S.P.E.C.I.A.L. point(s) too many`
      return null
    }
    case 2: {
      if (!isOriginId(origin)) return 'Choose an origin first'
      const allowed = tagsAllowed(origin, sheet)
      if (sheet.tags.length !== allowed) return `Tag exactly ${allowed} skills`
      const { autoTags, limitedTags, blockedSkills } = traitEffects(origin, sheet)
      for (const skill of autoTags) {
        if (!sheet.tags.includes(skill)) return `${skill} must be one of your tag skills`
      }
      // Each limited tag needs a tagged skill from its list. Only Brotherhood
      // has one, so checking each list on its own is enough.
      for (const list of limitedTags) {
        if (!sheet.tags.some((tag) => list.includes(tag))) {
          return `Tag at least one of ${list.join(', ')}`
        }
      }
      for (const skill of blockedSkills) {
        if (sheet.tags.includes(skill)) return `${skill} can't be tagged without the Pincer`
        if (sheet.skills[skill] > 0) return `${skill} can't have ranks without the Pincer`
      }
      for (const skill of SKILL_NAMES) {
        const { min, max } = skillLimits(origin, sheet, skill)
        const rank = sheet.skills[skill]
        if (rank < min || rank > max) return `${skill} must be between ${min} and ${max}`
      }
      const left = skillPointsLeft(sheet)
      if (left > 0) return `Spend your remaining ${left} skill point(s)`
      if (left < 0) return `You've spent ${-left} skill point(s) too many`
      return null
    }
    case 3: {
      if (!isOriginId(origin)) return 'Choose an origin first'
      const required = perksRequired(origin, sheet)
      if (sheet.perks.length !== required)
        return `Choose ${required} perk${required === 1 ? '' : 's'}`
      if (sheet.perks.some((perk) => perk.name.trim() === '')) return 'Choose a perk from the list'
      for (const perk of sheet.perks) {
        const otherPerks = sheet.perks.filter((other) => other !== perk).map((other) => other.name)
        const taker = { origin, level: CREATION_LEVEL, sheet, otherPerks }
        const problem = perkProblem(perkList, perk.name, taker)
        if (problem) return problem
      }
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
export function validateCreation(
  draft: CreationDraft,
  perkList: PerkTemplate[] = [],
): { step: number; message: string } | null {
  for (let step = 0; step < CREATION_STEPS.length; step++) {
    const message = validateStep(step, draft, perkList)
    if (message) return { step, message }
  }
  return null
}
