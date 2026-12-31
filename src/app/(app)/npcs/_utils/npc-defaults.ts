import {
  characterWithSuggestedStats,
  creatureWithSuggestedStats,
  withSuggestedStats,
} from '@/domain/rules/npc-stats'
import type {
  CharacterAttack,
  Creature,
  CreatureAttack,
  Npc,
  NpcCharacter,
} from '@/domain/schema/npc.schema'

// Starting points for the New NPC form. A level 1 Normal NPC with the book's
// totals, and its derived numbers worked out by the rules. The name is left for
// the GM to fill in.

function noResistance(): Npc['resistances'] {
  const none = () => [{ value: 0, where: 'All' }]
  return { Physical: none(), Energy: none(), Radiation: none(), Poison: none() }
}

// What every NPC has, empty.
function blankCommon() {
  return {
    name: '',
    level: 1,
    xp: 0,
    keywords: [],
    description: '',
    hp: 0,
    initiative: 0,
    defense: 0,
    resistances: noResistance(),
    abilities: [],
    inventory: [],
    notes: '',
  }
}

// Body + Mind 9, as the book suggests for level 1.
export function blankCreature(): Creature {
  return creatureWithSuggestedStats({
    ...blankCommon(),
    kind: 'creature',
    tier: 'normal',
    body: 5,
    mind: 4,
    skills: { melee: 1, guns: null, other: 1 },
    attacks: [],
  })
}

// S.P.E.C.I.A.L. 36, as the book suggests for level 1.
export function blankCharacter(): NpcCharacter {
  return characterWithSuggestedStats({
    ...blankCommon(),
    kind: 'character',
    tier: 'normal',
    special: { STR: 5, PER: 5, END: 5, CHA: 5, INT: 5, AGI: 6, LCK: 5 },
    skills: {},
    tags: [],
    carryWeight: 0,
    meleeBonus: 0,
    luckPoints: null,
    attacks: [],
  })
}

// Changing kind on the New NPC form keeps what both kinds share and starts the
// rest again. Attacks go too: creatures and characters attack with different
// attributes and skills.
export function switchKind(npc: Npc): Npc {
  const fresh = npc.kind === 'creature' ? blankCharacter() : blankCreature()
  const { name, level, xp, keywords, description, resistances, abilities, inventory, notes } = npc
  return withSuggestedStats({
    ...fresh,
    name,
    level,
    xp,
    keywords,
    description,
    resistances,
    abilities,
    inventory,
    notes,
  })
}

// New attacks, with the usual attribute and skill for the kind.
export function newCreatureAttack(): CreatureAttack {
  return { ...newAttackCommon(), attribute: 'Body', skill: 'Melee' }
}

export function newCharacterAttack(): CharacterAttack {
  return { ...newAttackCommon(), attribute: 'AGI', skill: 'Small Guns' }
}

function newAttackCommon() {
  return {
    name: '',
    tn: 0,
    damage: 2,
    damageType: 'Physical',
    effects: '',
    qualities: '',
    range: null,
    fireRate: null,
  } as const
}
