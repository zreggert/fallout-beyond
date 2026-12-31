import { NPC_KIND_NAMES, NPC_TIER_NAMES } from '@/domain/rules/reference-data'
import type {
  CharacterAttack,
  CreatureAttack,
  DamageResistance,
  Npc,
} from '@/domain/schema/npc.schema'

// "Level 11 · Normal Creature", like the line under a name in the book.
export function npcTypeLine(npc: Npc): string {
  return `Level ${npc.level} · ${NPC_TIER_NAMES[npc.tier]} ${NPC_KIND_NAMES[npc.kind]}`
}

// "Immune", or each value and where it applies: "6 (All)" or "3 (Arms), 5 (Torso)".
export function resistanceText(resistance: DamageResistance): string {
  if (resistance === 'immune') return 'Immune'
  return resistance.map(({ value, where }) => `${value} (${where})`).join(', ')
}

// How the book writes an attack: "Body + Melee (TN 14), 6 CD Physical damage".
export function attackLine(attack: CreatureAttack | CharacterAttack): string {
  return `${attack.attribute} + ${attack.skill} (TN ${attack.tn}), ${attack.damage} CD ${attack.damageType} damage`
}
