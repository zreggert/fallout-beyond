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

// Origins. Summaries are short descriptions written for this app, not book
// text. What each origin changes comes from its traits, in traits.ts.
export type OriginDefinition = {
  id: string
  name: string
  summary: string
}

export const ORIGINS = [
  {
    id: 'brotherhood',
    name: 'Brotherhood Initiate',
    summary:
      'A recruit of the Brotherhood of Steel, bound by its chain of command and its mission to secure technology.',
  },
  {
    id: 'ghoul',
    name: 'Ghoul',
    summary:
      'Radiation has kept you alive far longer than nature intended, at the cost of your looks.',
  },
  {
    id: 'super-mutant',
    name: 'Super Mutant',
    summary:
      'Remade by the Forced Evolutionary Virus: huge, tough and strong, but limited in intellect and charm.',
  },
  {
    id: 'mister-handy',
    name: 'Mister Handy',
    summary: 'A multi-armed robot assistant, built to serve but now making your own way.',
  },
  {
    id: 'survivor',
    name: 'Survivor',
    summary: 'Born and raised in the Wasteland, hardened by it.',
  },
  {
    id: 'vault-dweller',
    name: 'Vault Dweller',
    summary: 'Raised in a Vault-Tec vault and now facing the world outside.',
  },
  {
    id: 'custom',
    name: 'Other / Custom',
    summary: 'An origin from a supplement or your GM.',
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
  specialBase: 5, // every attribute starts here (plus trait bonuses)
  specialExtra: 5, // points to spend on top
  specialMin: 4, // lowest an attribute may go (plus trait bonuses)
  specialMax: 10, // normal maximum, unless a trait overrides it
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

// NPCs (the Denizens of the Wasteland chapter). A creature is a simpler NPC, like a mole
// rat or a feral ghoul, with Body and Mind instead of S.P.E.C.I.A.L. A character is
// an intelligent NPC with a full set of S.P.E.C.I.A.L.
export const NPC_KINDS = ['creature', 'character'] as const
export type NpcKind = (typeof NPC_KINDS)[number]
export const NPC_KIND_NAMES = {
  creature: 'Creature',
  character: 'Character',
} as const satisfies Record<NpcKind, string>

// Each kind has its own types: Mighty and Legendary are creatures only,
// Notable and Major are characters only.
export const CREATURE_TIERS = ['normal', 'mighty', 'legendary'] as const
export type CreatureTier = (typeof CREATURE_TIERS)[number]
export const CHARACTER_TIERS = ['normal', 'notable', 'major'] as const
export type CharacterTier = (typeof CHARACTER_TIERS)[number]

export const NPC_TIER_NAMES = {
  normal: 'Normal',
  mighty: 'Mighty',
  legendary: 'Legendary',
  notable: 'Notable',
  major: 'Major',
} as const satisfies Record<CreatureTier | CharacterTier, string>

// Creatures use these in place of S.P.E.C.I.A.L. and the 17 skills.
export const CREATURE_ATTRIBUTES = ['Body', 'Mind'] as const
export type CreatureAttribute = (typeof CREATURE_ATTRIBUTES)[number]
export const CREATURE_SKILLS = ['Melee', 'Guns', 'Other'] as const
export type CreatureSkill = (typeof CREATURE_SKILLS)[number]

// Offered as you type; GMs can add their own, like a faction.
export const NPC_KEYWORD_SUGGESTIONS = [
  'Human',
  'Raider',
  'Brotherhood',
  'Ghoul',
  'Super Mutant',
  'Robot',
  'Mutated',
  'Mammal',
  'Lizard',
  'Insect',
] as const

// How an NPC feels about the party. Set per campaign, as the same NPC can be an ally
// in one game and an enemy in another.
export const NPC_REACTIONS = ['ally', 'enemy', 'bystander'] as const
export type NpcReaction = (typeof NPC_REACTIONS)[number]

export const NPC_REACTION_NAMES = {
  ally: 'Ally',
  enemy: 'Enemy',
  bystander: 'Bystander',
} as const satisfies Record<NpcReaction, string>

// The book's guidelines for building NPCs. The app uses them to fill in suggestions
// and warn about unusual numbers, never to refuse an NPC.
export const NPC_RULES = {
  creature: {
    attributeMin: 4,
    attributeMax: 12,
    // Body + Mind = base + half the level, rounded up, plus the type's bonus.
    attributeTotalBase: 8,
    attributeTotalBonus: { normal: 0, mighty: 2, legendary: 4 },
    hpMultiplier: { normal: 1, mighty: 2, legendary: 3 },
    defense: 1,
  },
  character: {
    attributeMin: 4,
    attributeMax: 10,
    // S.P.E.C.I.A.L. total = base + half the level, rounded up.
    specialTotalBase: { normal: 35, notable: 42, major: 49 },
    tagSkills: { normal: 2, notable: 3, major: 4 },
    tagRank: 2,
    initiativeBonus: { normal: 0, notable: 2, major: 4 },
    // Extra HP, in multiples of LCK.
    hpLuckMultiplier: { normal: 0, notable: 1, major: 2 },
    // The book's NPCs carry 50 + 10 x STR lbs, less than player characters.
    carryWeight: { base: 50, perStr: 10 },
  },
} as const
