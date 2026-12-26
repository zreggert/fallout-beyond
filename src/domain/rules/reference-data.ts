export const SPECIAL_KEYS = ['STR', 'PER', 'END', 'CHA', 'INT', 'AGI', 'LCK'] as const
export type SpecialKey = (typeof SPECIAL_KEYS)[number] // 'STR' | 'PER' | ... | 'LCK'

export const SKILLS = [
  { name: 'Athletics', attr: 'STR' },
  { name: 'Barter', attr: 'CHA' },
  { name: 'Big Guns', attr: 'END' },
  { name: 'Energy Weapons', attr: 'PER' },
  { name: 'Explosives', attr: 'PER' },
  { name: 'Lockpick', attr: 'PER' },
  { name: 'Medicine', attr: 'INT' },
  { name: 'Melee Weapons', attr: 'STR' },
  { name: 'Pilot', attr: 'PER' },
  { name: 'Repair', attr: 'INT' },
  { name: 'Science', attr: 'INT' },
  { name: 'Small Guns', attr: 'AGI' },
  { name: 'Sneak', attr: 'AGI' },
  { name: 'Speech', attr: 'CHA' },
  { name: 'Survival', attr: 'END' },
  { name: 'Throwing', attr: 'AGI' },
  { name: 'Unarmed', attr: 'STR' },
] as const satisfies readonly { name: string; attr: SpecialKey }[]
export type SkillName = (typeof SKILLS)[number]['name']
export const SKILL_NAMES = SKILLS.map((s) => s.name)

export const SPECIAL_NAMES = {
  STR: 'Strength',
  PER: 'Perception',
  END: 'Endurance',
  CHA: 'Charisma',
  INT: 'Intelligence',
  AGI: 'Agility',
  LCK: 'Luck',
} as const satisfies Record<SpecialKey, string>

/*
 * Origins. Summaries are short descriptions written for this app, not book text.
 *   specialBonus – added to an attribute's starting value
 *   specialMax   – replaces the normal maximum for an attribute
 *   bonusTags    – extra tag skills beyond the normal count
 * Only Super Mutant has mechanical values filled in. Check every origin
 * against the rulebook and fill in the rest.
 */
export type OriginDefinition = {
  id: string
  name: string
  summary: string
  specialBonus: Partial<Record<SpecialKey, number>>
  specialMax: Partial<Record<SpecialKey, number>>
  bonusTags: number
}

export const ORIGINS = [
  {
    id: 'brotherhood',
    name: 'Brotherhood Initiate',
    summary:
      'A recruit of the Brotherhood of Steel, bound by its chain of command and its mission to secure technology.',
    specialBonus: {},
    specialMax: {},
    bonusTags: 0,
  },
  {
    id: 'ghoul',
    name: 'Ghoul',
    summary:
      'Radiation has kept you alive far longer than nature intended, at the cost of your looks.',
    specialBonus: {},
    specialMax: {},
    bonusTags: 0,
  },
  {
    id: 'super-mutant',
    name: 'Super Mutant',
    summary:
      'Remade by the Forced Evolutionary Virus: huge, tough and strong, but limited in intellect and charm.',
    specialBonus: { STR: 2, END: 2 },
    specialMax: { STR: 12, END: 12, INT: 6, CHA: 6 },
    bonusTags: 0,
  },
  {
    id: 'mister-handy',
    name: 'Mister Handy',
    summary: 'A multi-armed robot assistant, built to serve but now making your own way.',
    specialBonus: {},
    specialMax: {},
    bonusTags: 0,
  },
  {
    id: 'survivor',
    name: 'Survivor',
    summary: 'Born and raised in the Wasteland, hardened by it.',
    specialBonus: {},
    specialMax: {},
    bonusTags: 0,
  },
  {
    id: 'vault-dweller',
    name: 'Vault Dweller',
    summary: 'Raised in a Vault-Tec vault and now facing the world outside.',
    specialBonus: {},
    specialMax: {},
    bonusTags: 0,
  },
  {
    id: 'custom',
    name: 'Other / Custom',
    summary: 'An origin from a supplement or your GM.',
    specialBonus: {},
    specialMax: {},
    bonusTags: 0,
  },
] as const satisfies readonly OriginDefinition[]

export type OriginId = (typeof ORIGINS)[number]['id']
export const ORIGIN_IDS = ORIGINS.map((o) => o.id)

export function getOrigin(id: OriginId): OriginDefinition {
  const origin = ORIGINS.find((o) => o.id === id)
  if (!origin) throw new Error(`Unknown origin: ${id}`)
  return origin
}

/*
 * Character creation and advancement numbers. These come from memory of the
 * 2d20 rules, not the book: CHECK THEM AGAINST YOUR RULEBOOK.
 */
export const CREATION_RULES = {
  specialBase: 5, // every attribute starts here (plus origin bonus)
  specialExtra: 5, // points to spend on top
  specialMin: 4, // lowest an attribute may go (plus origin bonus)
  specialMax: 10, // normal maximum, unless the origin overrides it
  tagCount: 3, // tag skills chosen at creation
  tagBonus: 2, // free ranks each tag skill gets
  skillPointsBase: 9, // skill ranks to spend = skillPointsBase + INT
  creationSkillMax: 3, // max rank in any skill at creation
  startingPerks: 1, // perks chosen at creation
} as const

export const ADVANCEMENT_RULES = {
  skillMax: 6, // max rank in any skill after creation
  hpPerLevel: 1,
  skillRanksPerLevel: 1,
  perksPerLevel: 1,
} as const

// Longest text the sheet accepts for notes. The change schema enforces these,
// and the editors use them for maxLength.
export const TEXT_LIMITS = {
  notes: 20000,
  perkNotes: 5000,
} as const

// Hit locations and their d20 ranges, for armor.
export const LOCATIONS = [
  { name: 'Head', roll: '1–2' },
  { name: 'Torso', roll: '3–8' },
  { name: 'Left Arm', roll: '9–11' },
  { name: 'Right Arm', roll: '12–14' },
  { name: 'Left Leg', roll: '15–17' },
  { name: 'Right Leg', roll: '18–20' },
] as const
export type LocationName = (typeof LOCATIONS)[number]['name']
export const LOCATION_NAMES = LOCATIONS.map((l) => l.name)
// Where armor can be worn: one hit location, or the whole body ('All'), like
// a vault suit.
export const ARMOR_LOCATIONS = [...LOCATION_NAMES, 'All'] as const

export const DAMAGE_TYPES = ['Physical', 'Energy', 'Radiation', 'Poison'] as const
export type DamageType = (typeof DAMAGE_TYPES)[number]

export const RANGES = ['Close', 'Medium', 'Long', 'Extreme'] as const
export type Range = (typeof RANGES)[number]
