import { ADVANCEMENT_RULES } from './reference-data'
import type { CombinedTraitEffects } from './traits'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'

type Special = CharacterSheet['special']

// The trait effects that change derived stats. traitEffects() returns all of
// them; leaving them out means the normal rules.
export type TraitAdjustments = Pick<CombinedTraitEffects, 'carryWeight' | 'meleeDamage' | 'maxLuck'>

const NO_TRAITS: TraitAdjustments = {
  carryWeight: { base: 150, perStr: 10 },
  meleeDamage: 0,
  maxLuck: 0,
}

export function maxHP(special: Special, level: number): number {
  return special.END + special.LCK + (level - 1) * ADVANCEMENT_RULES.hpPerLevel
}

export function defense(special: Special): number {
  return special.AGI >= 9 ? 2 : 1
}

export function initiative(special: Special): number {
  return special.PER + special.AGI
}

// The bonus from STR, plus any from traits (Heavy Handed).
export function meleeDamageBonus(special: Special, traits = NO_TRAITS): number {
  const fromStrength = special.STR >= 11 ? 3 : special.STR >= 9 ? 2 : special.STR >= 7 ? 1 : 0
  return fromStrength + traits.meleeDamage
}

// Normally 150 + 10 x STR lbs. Small Frame and Mister Handy change the formula.
export function carryWeight(special: Special, traits = NO_TRAITS): number {
  return traits.carryWeight.base + traits.carryWeight.perStr * special.STR
}

// Luck Points can't go above the Luck attribute (1 less with Gifted).
export function maxLuckPoints(special: Special, traits = NO_TRAITS): number {
  return Math.max(special.LCK + traits.maxLuck, 0)
}

export type DerivedStats = {
  maxHP: number
  defense: number
  initiative: number
  meleeDamageBonus: number
  carryWeight: number
}

export function getDerivedStats(special: Special, level: number, traits = NO_TRAITS): DerivedStats {
  return {
    maxHP: maxHP(special, level),
    defense: defense(special),
    initiative: initiative(special),
    meleeDamageBonus: meleeDamageBonus(special, traits),
    carryWeight: carryWeight(special, traits),
  }
}
