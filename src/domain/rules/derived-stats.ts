import { ADVANCEMENT_RULES } from './reference-data'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'

type Special = CharacterSheet['special']

export function maxHP(special: Special, level: number): number {
  return special.END + special.LCK + (level - 1) * ADVANCEMENT_RULES.hpPerLevel
}

export function defense(special: Special): number {
  return special.AGI >= 9 ? 2 : 1
}

export function initiative(special: Special): number {
  return special.PER + special.AGI
}

export function meleeDamageBonus(special: Special): number {
  if (special.STR >= 11) return 3
  if (special.STR >= 9) return 2
  if (special.STR >= 7) return 1
  return 0
}

export function carryWeight(special: Special): number {
  return 150 + 10 * special.STR
}

export type DerivedStats = {
  maxHP: number
  defense: number
  initiative: number
  meleeDamageBonus: number
  carryWeight: number
}

export function getDerivedStats(special: Special, level: number): DerivedStats {
  return {
    maxHP: maxHP(special, level),
    defense: defense(special),
    initiative: initiative(special),
    meleeDamageBonus: meleeDamageBonus(special),
    carryWeight: carryWeight(special),
  }
}
