import type { CharacterSheet } from '@/domain/schema/sheet.schema'
import {
  SPECIAL_KEYS,
  type DamageType,
  type LocationName,
  type OriginId,
  type SkillName,
  type SpecialKey,
} from './reference-data'

export type Immunity = Extract<DamageType, 'Radiation' | 'Poison'>

// What a trait changes that the app works out. Everything else a trait does
// is played at the table, so it's only in the trait's summary.
type TraitEffects = {
  // Added to the starting value at creation, like an origin bonus.
  specialBonus?: Partial<Record<SpecialKey, number>>
  // Replaces the normal maximum of 10.
  specialMax?: Partial<Record<SpecialKey, number>>
  // Extra tag skills of the player's choice.
  extraTags?: number
  // One extra tag skill that must be one of these.
  limitedTag?: readonly SkillName[]
  // Tag skills the character always has.
  autoTags?: readonly SkillName[]
  immunities?: readonly Immunity[]
  // Carry weight is base + perStr x STR. The normal rule is 150 + 10 x STR.
  carryWeight?: { base: number; perStr: number }
  // Added to max Luck points (normally the Luck attribute).
  maxLuck?: number
  // Added to the Melee Damage bonus, in CD.
  meleeDamage?: number
  // The most ranks any skill can have after creation (normally 6).
  skillMax?: number
  // How many attributes the player picks for +1 each (Gifted).
  pickedAttributes?: number
  // How many arm attachments the player picks (Mister Handy).
  armAttachments?: number
  // Other names for the hit locations, for bodies that aren't human.
  locationNames?: Partial<Record<LocationName, string>>
}

type TraitDefinition = {
  id: string
  name: string
  // A short reminder in our own words, shown on the sheet.
  summary: string
  effects: TraitEffects
}

export const TRAITS = [
  {
    id: 'chain-that-binds',
    name: 'The Chain That Binds',
    summary: 'One extra tag skill, which must be Energy Weapons, Science or Repair.',
    effects: { limitedTag: ['Energy Weapons', 'Science', 'Repair'] },
  },
  {
    id: 'necrotic-post-human',
    name: 'Necrotic Post-Human',
    summary:
      'Immune to radiation damage, and healed by it instead: 1 HP for every 3 radiation damage. Resting somewhere irradiated lets you re-roll the dice pool when checking if injuries heal. Survival is a tag skill.',
    effects: { autoTags: ['Survival'], immunities: ['Radiation'] },
  },
  {
    id: 'forced-evolution',
    name: 'Forced Evolution',
    summary:
      '+2 STR and END at creation. STR and END can reach 12, but INT and CHA top out at 6. No more than 4 ranks in any skill. Immune to radiation and poison damage.',
    effects: {
      specialBonus: { STR: 2, END: 2 },
      specialMax: { STR: 12, END: 12, INT: 6, CHA: 6 },
      skillMax: 4,
      immunities: ['Radiation', 'Poison'],
    },
  },
  {
    id: 'mister-handy-robot',
    name: 'Mister Handy Robot',
    summary:
      '360° vision and sensors for smells, chemicals and radiation: -1 difficulty on Perception tests using sight or smell. Immune to radiation and poison damage. No chems, food, drink or rest. Hovers on jets, ignoring difficult terrain and obstacles. Carry weight is 150 lbs.; only modded armor raises it. Heals only through repairs. Three arm attachments instead of hands.',
    effects: {
      immunities: ['Radiation', 'Poison'],
      carryWeight: { base: 150, perStr: 0 },
      armAttachments: 3,
      locationNames: {
        Head: 'Optics',
        Torso: 'Main Body',
        'Left Arm': 'Arm 1',
        'Right Arm': 'Arm 2',
        'Left Leg': 'Arm 3',
        'Right Leg': 'Thruster',
      },
    },
  },
  {
    id: 'vault-kid',
    name: 'Vault Kid',
    summary:
      '-1 difficulty on END tests to resist disease. One extra tag skill of your choice. Once per quest the GM may add a complication from your Vault experiment or sheltered upbringing; when they do, you regain 1 Luck point.',
    effects: { extraTags: 1 },
  },
  {
    id: 'educated',
    name: 'Educated',
    summary:
      'One extra tag skill. Penalty: when you fail a test with a skill you have not tagged, the GM gains 1 AP.',
    effects: { extraTags: 1 },
  },
  {
    id: 'fast-shot',
    name: 'Fast Shot',
    summary:
      'A second major action in combat that makes a ranged attack costs 1 AP instead of 2. Penalty: you cannot take the Aim minor action.',
    effects: {},
  },
  {
    id: 'gifted',
    name: 'Gifted',
    summary:
      '+1 to two S.P.E.C.I.A.L. attributes of your choice. Penalty: your maximum Luck points are 1 less than your Luck.',
    effects: { pickedAttributes: 2, maxLuck: -1 },
  },
  {
    id: 'heavy-handed',
    name: 'Heavy Handed',
    summary:
      '+1 CD Melee Damage. Penalty: melee and unarmed attacks suffer a complication on a 19 or 20.',
    effects: { meleeDamage: 1 },
  },
  {
    id: 'small-frame',
    name: 'Small Frame',
    summary:
      'Re-roll 1d20 on AGI tests that rely on balance or contortion. Penalty: carry weight is 150 + 5 x STR lbs.',
    effects: { carryWeight: { base: 150, perStr: 5 } },
  },
] as const satisfies readonly TraitDefinition[]

export type Trait = (typeof TRAITS)[number]
export type TraitId = Trait['id']
export const TRAIT_IDS = TRAITS.map((trait) => trait.id)

// Mister Handy's arm attachments.
export const ARM_ATTACHMENTS = [
  '10mm Auto Pistol',
  'Buzz-Saw',
  'Flamer',
  'Laser Emitter',
  'Pincer',
] as const
export type ArmAttachment = (typeof ARM_ATTACHMENTS)[number]

// Skills a character with arm attachments can't use without the Pincer.
const NO_PINCER_SKILLS: readonly SkillName[] = ['Lockpick', 'Repair', 'Throwing']

// Which traits an origin gets: always the same ones, or a choice. With
// perkInstead, the player may take one trait fewer and one extra perk. Notes
// add a line under an option in the wizard.
type TraitRule =
  | { fixed: readonly TraitId[] }
  | {
      choose: number
      from: readonly TraitId[]
      perkInstead?: boolean
      notes?: Partial<Record<TraitId, string>>
    }

export const ORIGIN_TRAITS: Record<OriginId, TraitRule> = {
  brotherhood: { fixed: ['chain-that-binds'] },
  ghoul: { fixed: ['necrotic-post-human'] },
  'super-mutant': { fixed: ['forced-evolution'] },
  'mister-handy': { fixed: ['mister-handy-robot'] },
  survivor: {
    choose: 2,
    from: ['educated', 'fast-shot', 'gifted', 'heavy-handed', 'small-frame'],
    perkInstead: true,
  },
  'vault-dweller': {
    choose: 1,
    from: ['vault-kid', 'necrotic-post-human'],
    notes: { 'necrotic-post-human': "A Ghoul Vault Dweller, with your GM's permission" },
  },
  custom: { fixed: [] },
}

export function getTrait(id: TraitId): Trait {
  const trait = TRAITS.find((t) => t.id === id)
  if (!trait) throw new Error(`Unknown trait: ${id}`)
  return trait
}

// The traits the character has: the origin's fixed ones, or the choices on
// the sheet that this origin offers (each once, and no more than allowed).
export function characterTraits(originId: OriginId, sheet: CharacterSheet): Trait[] {
  const rule = ORIGIN_TRAITS[originId]
  if ('fixed' in rule) return rule.fixed.map(getTrait)

  const chosen = [...new Set(sheet.traitChoices.map((choice) => choice.id))]
  return chosen
    .filter((id) => rule.from.includes(id))
    .slice(0, rule.choose)
    .map(getTrait)
}

// Everything the character's traits add up to, with the normal rules filled
// in where no trait changes them.
export type CombinedTraitEffects = {
  specialBonus: Record<SpecialKey, number>
  specialMax: Partial<Record<SpecialKey, number>>
  extraTags: number
  // One list per limited tag; each needs its own tag from that list.
  limitedTags: (readonly SkillName[])[]
  autoTags: SkillName[]
  immunities: Immunity[]
  carryWeight: { base: number; perStr: number }
  maxLuck: number
  meleeDamage: number
  skillMax: number | null
  // Extra starting perks, for a Survivor who takes one trait instead of two.
  extraPerks: number
  // How many arm attachments to pick, and the skills blocked without a Pincer.
  armAttachments: number
  blockedSkills: SkillName[]
  locationNames: Record<LocationName, string>
}

// Checks the Origin step's choices: the right number of traits from the
// origin's list, two different attributes for Gifted, and the right number of
// arm attachments. Returns what's missing, or null.
export function validateTraitChoices(originId: OriginId, sheet: CharacterSheet): string | null {
  const rule = ORIGIN_TRAITS[originId]
  const ids = sheet.traitChoices.map((choice) => choice.id)

  if ('fixed' in rule) {
    if (ids.length > 0) return 'This origin has no traits to choose'
  } else {
    if (new Set(ids).size !== ids.length) return 'Each trait can only be chosen once'
    if (ids.some((id) => !rule.from.includes(id))) return "Choose traits from your origin's list"
    const fewest = rule.perkInstead ? rule.choose - 1 : rule.choose
    if (ids.length < fewest || ids.length > rule.choose) {
      return rule.perkInstead
        ? `Choose ${rule.choose} traits, or ${fewest} and an extra perk`
        : `Choose ${rule.choose} trait${rule.choose === 1 ? '' : 's'}`
    }
  }

  for (const trait of characterTraits(originId, sheet)) {
    const effects: TraitEffects = trait.effects
    if (!effects.pickedAttributes) continue
    const attributes = sheet.traitChoices.find((choice) => choice.id === trait.id)?.attributes ?? []
    if (new Set(attributes).size !== effects.pickedAttributes) {
      return `Pick ${effects.pickedAttributes} different attributes for ${trait.name}`
    }
  }

  const { armAttachments } = traitEffects(originId, sheet)
  if (sheet.armAttachments.length !== armAttachments) {
    return armAttachments === 0
      ? 'Only Mister Handy has arm attachments'
      : `Choose ${armAttachments} arm attachments`
  }

  return null
}

export function traitEffects(originId: OriginId, sheet: CharacterSheet): CombinedTraitEffects {
  const traits = characterTraits(originId, sheet)
  const combined: CombinedTraitEffects = {
    specialBonus: { STR: 0, PER: 0, END: 0, CHA: 0, INT: 0, AGI: 0, LCK: 0 },
    specialMax: {},
    extraTags: 0,
    limitedTags: [],
    autoTags: [],
    immunities: [],
    carryWeight: { base: 150, perStr: 10 },
    maxLuck: 0,
    meleeDamage: 0,
    skillMax: null,
    extraPerks: 0,
    armAttachments: 0,
    blockedSkills: [],
    locationNames: {
      Head: 'Head',
      Torso: 'Torso',
      'Left Arm': 'Left Arm',
      'Right Arm': 'Right Arm',
      'Left Leg': 'Left Leg',
      'Right Leg': 'Right Leg',
    },
  }

  for (const trait of traits) {
    const effects: TraitEffects = trait.effects

    for (const key of SPECIAL_KEYS) combined.specialBonus[key] += effects.specialBonus?.[key] ?? 0
    Object.assign(combined.specialMax, effects.specialMax)
    combined.extraTags += effects.extraTags ?? 0
    if (effects.limitedTag) combined.limitedTags.push(effects.limitedTag)
    combined.autoTags.push(...(effects.autoTags ?? []))
    combined.immunities.push(...(effects.immunities ?? []))
    if (effects.carryWeight) combined.carryWeight = effects.carryWeight
    combined.maxLuck += effects.maxLuck ?? 0
    combined.meleeDamage += effects.meleeDamage ?? 0
    if (effects.skillMax !== undefined) combined.skillMax = effects.skillMax
    combined.armAttachments += effects.armAttachments ?? 0
    Object.assign(combined.locationNames, effects.locationNames)

    // Gifted: +1 to each attribute the player picked, up to the number allowed.
    if (effects.pickedAttributes) {
      const choice = sheet.traitChoices.find((c) => c.id === trait.id)
      const picked = [...new Set(choice?.attributes ?? [])].slice(0, effects.pickedAttributes)
      for (const key of picked) combined.specialBonus[key] += 1
    }
  }

  combined.autoTags = [...new Set(combined.autoTags)]
  combined.immunities = [...new Set(combined.immunities)]

  const rule = ORIGIN_TRAITS[originId]
  if ('choose' in rule && rule.perkInstead && traits.length === rule.choose - 1) {
    combined.extraPerks = 1
  }

  if (combined.armAttachments > 0 && !sheet.armAttachments.includes('Pincer')) {
    combined.blockedSkills = [...NO_PINCER_SKILLS]
  }

  return combined
}
