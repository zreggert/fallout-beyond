import { defense, initiative, meleeDamageBonus } from './derived-stats'
import { NPC_RULES, SPECIAL_KEYS, type CharacterTier, type CreatureTier } from './reference-data'
import type {
  CharacterAttack,
  Creature,
  CreatureAttack,
  Npc,
  NpcCharacter,
} from '@/domain/schema/npc.schema'

// The book's rules for building NPCs (Denizens of the Wasteland). The form uses these
// to fill in numbers the GM hasn't typed, and to point out ones that don't match the
// guidelines. A stat block copied from the book keeps its printed numbers, even
// where they differ.

const CREATURE = NPC_RULES.creature
const CHARACTER = NPC_RULES.character

function halfRoundedUp(value: number): number {
  return Math.ceil(value / 2)
}

// The dericed numbers on a stat block, as the rules would work them out.
export type CreatureSuggestions = Pick<Creature, 'hp' | 'initiative' | 'defense'>
export type CharacterSuggestions = Pick<
  NpcCharacter,
  'hp' | 'initiative' | 'defense' | 'carryWeight' | 'meleeBonus' | 'luckPoints'
>

type CreatureInput = Pick<Creature, 'tier' | 'level' | 'body' | 'mind'>
type CharacterInput = Pick<NpcCharacter, 'tier' | 'level' | 'special'>

// Creatures: Initiative is Body + Mind. HP is Body + Level, doubled for Mighty
// and tripled for Legendary. Defense is normally 1. Special abilities like Big
// change these, so they're left to the GM.
export function suggestCreatureStats({
  tier,
  level,
  body,
  mind,
}: CreatureInput): CreatureSuggestions {
  return {
    hp: (body + level) * CREATURE.hpMultiplier[tier],
    initiative: body + mind,
    defense: CREATURE.defense,
  }
}

// Characters: Defense, Initiative and melee bonus work as for player characters,
// with extra Initiative for Notable and Major. Carry weight is 50 + 10 x STR, as the
// book's NPCs are printed. HP is END + Level, plus LCK for Notable or twice LCK for
// Major. Normal characters have no Luck points; Notable have half their LCK (rounded
// up), Major all of it.
export function suggestCharacterStats({
  tier,
  level,
  special,
}: CharacterInput): CharacterSuggestions {
  return {
    hp: special.END + level + special.LCK * CHARACTER.hpLuckMultiplier[tier],
    initiative: initiative(special) + CHARACTER.initiativeBonus[tier],
    defense: defense(special),
    carryWeight: CHARACTER.carryWeight.base + CHARACTER.carryWeight.perStr * special.STR,
    meleeBonus: meleeDamageBonus(special),
    luckPoints: luckPointsFor(tier, special.LCK),
  }
}

function luckPointsFor(tier: CharacterTier, luck: number): number | null {
  if (tier === 'major') return luck
  if (tier === 'notable') return halfRoundedUp(luck)
  return null
}

// An attack's target number: the attribute plus the skill. A creature with
// no Guns skill counts it as 0.
export function creatureAttackTarget(
  creature: Pick<Creature, 'body' | 'mind' | 'skills'>,
  attack: Pick<CreatureAttack, 'attribute' | 'skill'>,
): number {
  const attribute = attack.attribute === 'Body' ? creature.body : creature.mind
  const skill =
    attack.skill === 'Melee'
      ? creature.skills.melee
      : attack.skill === 'Guns'
        ? (creature.skills.guns ?? 0)
        : creature.skills.other
  return attribute + skill
}

export function characterAttackTarget(
  character: Pick<NpcCharacter, 'special' | 'skills'>,
  attack: Pick<CharacterAttack, 'attribute' | 'skill'>,
): number {
  return character.special[attack.attribute] + (character.skills[attack.skill] ?? 0)
}

// Body + Mind for a creature of this level and type, by the book.
export function expectedBodyAndMind(tier: CreatureTier, level: number): number {
  return CREATURE.attributeTotalBase + halfRoundedUp(level) + CREATURE.attributeTotalBonus[tier]
}

// The S.P.E.C.I.A.L. total for a character of this level and type, by the book.
export function expectedSpecialTotal(tier: CharacterTier, level: number): number {
  return CHARACTER.specialTotalBase[tier] + halfRoundedUp(level)
}

// Skill ranks a character should have in all: the tag skills at rank 2, plus INT +
// Level extra points.
export function expectedSkillRanks(tier: CharacterTier, level: number, int: number): number {
  return CHARACTER.tagSkills[tier] * CHARACTER.tagRank + int + level
}

// Where a stat block differs from the book's guidelines. These are reminders for the
// GM, not errors: the NPC saves either way.
export function npcWarnings(npc: Npc): string[] {
  return npc.kind === 'creature' ? creatureWarnings(npc) : characterWarnings(npc)
}

function creatureWarnings(creature: Creature): string[] {
  const warnings: string[] = []
  const { attributeMin, attributeMax } = CREATURE

  for (const [label, value] of [
    ['Body', creature.body],
    ['Mind', creature.mind],
  ] as const) {
    if (value < attributeMin || value > attributeMax) {
      warnings.push(`${label} is usually between ${attributeMin} and ${attributeMax}`)
    }
  }

  const expected = expectedBodyAndMind(creature.tier, creature.level)
  const total = creature.body + creature.mind
  if (total !== expected) {
    warnings.push(`Body + Mind is ${total}; the book suggests ${expected} for this level and type`)
  }

  return warnings
}

function characterWarnings(character: NpcCharacter): string[] {
  const warnings: string[] = []
  const { attributeMin, attributeMax } = CHARACTER

  const outOfRange = SPECIAL_KEYS.filter(
    (key) => character.special[key] < attributeMin || character.special[key] > attributeMax,
  )
  if (outOfRange.length > 0) {
    warnings.push(
      `${outOfRange.join(', ')} ${outOfRange.length === 1 ? 'is' : 'are'} usually between ${attributeMin} and ${attributeMax}`,
    )
  }

  const expectedSpecial = expectedSpecialTotal(character.tier, character.level)
  const specialTotal = SPECIAL_KEYS.reduce((sum, key) => sum + character.special[key], 0)
  if (specialTotal !== expectedSpecial) {
    warnings.push(
      `S.P.E.C.I.A.L. adds up to ${specialTotal}; the book suggests ${expectedSpecial} for this level and type`,
    )
  }

  const expectedTags = CHARACTER.tagSkills[character.tier]
  if (character.tags.length !== expectedTags) {
    warnings.push(
      `${character.tags.length} tag skills; the book suggests ${expectedTags} for this type`,
    )
  }

  const expectedRanks = expectedSkillRanks(character.tier, character.level, character.special.INT)
  const ranks = Object.values(character.skills).reduce((sum, rank) => sum + (rank ?? 0), 0)
  if (ranks !== expectedRanks) {
    warnings.push(`Skill ranks add up to ${ranks}; the book suggests ${expectedRanks}`)
  }

  return warnings
}
