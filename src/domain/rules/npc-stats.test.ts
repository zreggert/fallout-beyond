import { describe, expect, it } from 'vitest'
import {
  characterAttackTarget,
  creatureAttackTarget,
  expectedBodyAndMind,
  expectedSkillRanks,
  expectedSpecialTotal,
  npcBudgets,
  npcWarnings,
  suggestCharacterStats,
  suggestCreatureStats,
  withSuggestedStats,
} from './npc-stats'
import {
  npcSchema,
  type CharacterAttack,
  type Creature,
  type CreatureAttack,
  type NpcCharacter,
} from '@/domain/schema/npc.schema'

// Numbers from the rulebook's stat blocks, to check the rules give the same
// results as the book.

const NO_DR = { value: 0, where: 'All' }

function makeCreature(changes: Partial<Creature> = {}): Creature {
  return {
    kind: 'creature',
    name: 'Test creature',
    tier: 'normal',
    level: 11,
    xp: 81,
    keywords: ['Mutated', 'Reptile'],
    description: '',
    body: 9,
    mind: 5,
    skills: { melee: 5, guns: null, other: 3 },
    hp: 20,
    initiative: 14,
    defense: 2,
    resistances: { Physical: [NO_DR], Energy: [NO_DR], Radiation: 'immune', Poison: [NO_DR] },
    attacks: [],
    abilities: [],
    inventory: [],
    notes: '',
    ...changes,
  }
}

// A level 2 Normal character, like the book's Raider.
function makeCharacter(changes: Partial<NpcCharacter> = {}): NpcCharacter {
  return {
    kind: 'character',
    name: 'Test character',
    tier: 'normal',
    level: 2,
    xp: 17,
    keywords: ['Human', 'Raider'],
    description: '',
    special: { STR: 6, PER: 5, END: 6, CHA: 4, INT: 5, AGI: 6, LCK: 4 },
    skills: {
      Medicine: 1,
      'Melee Weapons': 2,
      Repair: 1,
      'Small Guns': 2,
      Sneak: 1,
      Survival: 1,
      Throwing: 1,
      Unarmed: 2,
    },
    tags: ['Melee Weapons', 'Small Guns'],
    hp: 8,
    initiative: 11,
    defense: 1,
    carryWeight: 110,
    meleeBonus: 0,
    luckPoints: null,
    resistances: { Physical: [NO_DR], Energy: [NO_DR], Radiation: [NO_DR], Poison: [NO_DR] },
    attacks: [],
    abilities: [],
    inventory: [],
    notes: '',
    ...changes,
  }
}

// A level 10 Major character, like the book's Raider Boss.
const MAJOR_SPECIAL = { STR: 8, PER: 9, END: 8, CHA: 8, INT: 7, AGI: 8, LCK: 6 }

describe('creature suggestions', () => {
  it('works out Initiative and HP from Body, Mind and Level', () => {
    expect(suggestCreatureStats({ tier: 'normal', level: 11, body: 9, mind: 5 })).toEqual({
      hp: 20,
      initiative: 14,
      defense: 1,
    })
  })

  it('doubles HP for Mighty and triples it for Legendary', () => {
    const creature = { level: 4, body: 6, mind: 4 }
    expect(suggestCreatureStats({ ...creature, tier: 'mighty' }).hp).toBe(20)
    expect(suggestCreatureStats({ ...creature, tier: 'legendary' }).hp).toBe(30)
  })

  it('expects Body + Mind to grow with level and type', () => {
    expect(expectedBodyAndMind('normal', 11)).toBe(14)
    expect(expectedBodyAndMind('mighty', 11)).toBe(16)
    expect(expectedBodyAndMind('legendary', 11)).toBe(18)
  })

  it('adds the attribute and skill for an attack', () => {
    const creature = makeCreature()
    expect(creatureAttackTarget(creature, { attribute: 'Body', skill: 'Melee' })).toBe(14)
    // No Guns skill counts as 0.
    expect(creatureAttackTarget(creature, { attribute: 'Body', skill: 'Guns' })).toBe(9)
  })
})

describe('character suggestions', () => {
  it('matches a Normal character', () => {
    expect(
      suggestCharacterStats({ tier: 'normal', level: 2, special: makeCharacter().special }),
    ).toMatchObject({
      hp: 8,
      initiative: 11,
      defense: 1,
      carryWeight: 110,
      meleeBonus: 0,
      luckPoints: null,
    })
  })

  it('gives Major characters extra HP, Initiative and Luck points', () => {
    expect(
      suggestCharacterStats({ tier: 'major', level: 10, special: MAJOR_SPECIAL }),
    ).toMatchObject({ hp: 30, initiative: 21, carryWeight: 130, meleeBonus: 1, luckPoints: 6 })
  })

  it('gives Notable characters half their Luck, rounded up', () => {
    const special = { ...MAJOR_SPECIAL, LCK: 5 }
    expect(suggestCharacterStats({ tier: 'notable', level: 10, special }).luckPoints).toBe(3)
  })

  it('expects S.P.E.C.I.A.L. and skill totals by level and type', () => {
    expect(expectedSpecialTotal('normal', 2)).toBe(36)
    expect(expectedSpecialTotal('major', 10)).toBe(54)
    expect(expectedSkillRanks('normal', 2, 5)).toBe(11)
  })

  it('adds the attribute and skill for an attack, with missing skills as 0', () => {
    const character = makeCharacter()
    expect(characterAttackTarget(character, { attribute: 'AGI', skill: 'Small Guns' })).toBe(8)
    expect(characterAttackTarget(character, { attribute: 'PER', skill: 'Big Guns' })).toBe(5)
  })
})

// An attack with its TN not filled in yet.
const ATTACK = {
  tn: 0,
  damage: 3,
  damageType: 'Physical',
  effects: '',
  qualities: '',
  range: null,
  fireRate: null,
} as const

describe('npcBudgets', () => {
  it('counts Body + Mind for creatures', () => {
    expect(npcBudgets(makeCreature())).toEqual([{ label: 'Body + Mind', used: 14, expected: 14 }])
  })

  it('counts S.P.E.C.I.A.L., tag skills and skill ranks for characters', () => {
    expect(npcBudgets(makeCharacter())).toEqual([
      { label: 'S.P.E.C.I.A.L.', used: 36, expected: 36 },
      { label: 'Tag skills', used: 2, expected: 2 },
      { label: 'Skill ranks', used: 11, expected: 11 },
    ])
  })
})

describe('withSuggestedStats', () => {
  it("fills in a creature's derived numbers and attack TNs", () => {
    const claws: CreatureAttack = { ...ATTACK, name: 'Claws', attribute: 'Body', skill: 'Melee' }
    const creature = makeCreature({ hp: 0, initiative: 0, attacks: [claws] })

    expect(withSuggestedStats(creature)).toMatchObject({
      name: 'Test creature',
      hp: 20,
      initiative: 14,
      defense: 1,
      attacks: [{ name: 'Claws', tn: 14 }],
    })
  })

  it("fills in a character's derived numbers and attack TNs", () => {
    const pipeGun: CharacterAttack = {
      ...ATTACK,
      name: 'Pipe Gun',
      attribute: 'AGI',
      skill: 'Small Guns',
    }
    const character = makeCharacter({ hp: 0, carryWeight: 0, attacks: [pipeGun] })

    expect(withSuggestedStats(character)).toMatchObject({
      hp: 8,
      carryWeight: 110,
      luckPoints: null,
      attacks: [{ name: 'Pipe Gun', tn: 8 }],
    })
  })
})

describe('npcWarnings', () => {
  it('has nothing to say about stat blocks that follow the book', () => {
    expect(npcWarnings(makeCreature())).toEqual([])
    expect(npcWarnings(makeCharacter())).toEqual([])
  })

  it('points out a creature whose Body + Mind is off', () => {
    expect(npcWarnings(makeCreature({ body: 13 }))).toEqual([
      'Body is usually between 4 and 12',
      'Body + Mind is 18; the book suggests 14 for this level and type',
    ])
  })

  it('points out a character with the wrong totals', () => {
    const character = makeCharacter({
      tier: 'notable',
      special: { ...makeCharacter().special, STR: 11 },
    })
    expect(npcWarnings(character)).toEqual([
      'STR is usually between 4 and 10',
      'S.P.E.C.I.A.L. adds up to 41; the book suggests 43 for this level and type',
      '2 tag skills; the book suggests 3 for this type',
      'Skill ranks add up to 11; the book suggests 13',
    ])
  })
})

describe('npcSchema', () => {
  it('accepts both kinds of stat block', () => {
    expect(npcSchema.safeParse(makeCreature()).success).toBe(true)
    expect(npcSchema.safeParse(makeCharacter()).success).toBe(true)
  })

  it('refuses a type from the other kind, like a Legendary character', () => {
    const result = npcSchema.safeParse({ ...makeCharacter(), tier: 'legendary' })
    expect(result.success).toBe(false)
  })

  it('refuses a character attack using a creature skill', () => {
    const attack = {
      name: 'Claws',
      attribute: 'Body',
      skill: 'Melee',
      tn: 14,
      damage: 6,
      damageType: 'Physical',
    }
    expect(npcSchema.safeParse({ ...makeCharacter(), attacks: [attack] }).success).toBe(false)
    expect(npcSchema.safeParse({ ...makeCreature(), attacks: [attack] }).success).toBe(true)
  })

  it('needs at least one value for a resistance that is not Immune', () => {
    const resistances = { ...makeCreature().resistances, Energy: [] }
    expect(npcSchema.safeParse({ ...makeCreature(), resistances }).success).toBe(false)
  })
})
