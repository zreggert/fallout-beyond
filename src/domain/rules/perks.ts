import type { PerkTemplate } from '@/domain/schema/catalog.schema'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'
import { findTemplate } from './catalog'
import { SPECIAL_KEYS, type OriginId } from './reference-data'
import { characterTraits } from './traits'

// Perks chosen in the wizard, and a Survivor's extra perk, are taken at level 1.
export const CREATION_LEVEL = 1

// What a perk's requirements are checked against.
export type PerkTaker = {
  origin: OriginId
  level: number
  sheet: CharacterSheet
  // The names of the character's other perks.
  otherPerks: string[]
}

type Requirement = { text: string; met: boolean }

function sameName(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

// Each of a perk's requirements, and whether the character meets it.
function checkRequirements({ requirements }: PerkTemplate, taker: PerkTaker): Requirement[] {
  const { special, level, notRobot, cannotHave, other } = requirements
  const checks: Requirement[] = []

  for (const key of SPECIAL_KEYS) {
    const needed = special[key]
    if (needed === undefined) continue
    checks.push({ text: `${key} ${needed}`, met: taker.sheet.special[key] >= needed })
  }
  if (level > 1) checks.push({ text: `Level ${level}+`, met: taker.level >= level })
  if (notRobot) {
    const isRobot = characterTraits(taker.origin, taker.sheet).some(
      (trait) => trait.id === 'mister-handy-robot',
    )
    checks.push({ text: 'not a robot', met: !isRobot })
  }
  for (const name of cannotHave) {
    checks.push({
      text: `not having ${name}`,
      met: !taker.otherPerks.some((perk) => sameName(perk, name)),
    })
  }
  // The app can't check free text, so it's only shown.
  if (other !== '') checks.push({ text: other, met: true })

  return checks
}

// A perk's requirements on one line, like "STR 7, Level 4+". Empty if it has none.
export function requirementsText(perk: PerkTemplate, taker: PerkTaker): string {
  return checkRequirements(perk, taker)
    .map((check) => check.text)
    .join(', ')
}

// Why the character can't take the perk with this name, or null if they can.
// Taking a perk again for its next rank isn't supported yet.
export function perkProblem(perkList: PerkTemplate[], name: string, taker: PerkTaker) {
  const perk = findTemplate(perkList, name, (template) => template.name)
  if (!perk) return `${name} isn't on the perk list. Choose one from the list`
  if (taker.otherPerks.some((other) => sameName(other, name)))
    return `You already have ${perk.name}`

  const unmet = checkRequirements(perk, taker).filter((check) => !check.met)
  if (unmet.length === 0) return null
  return `${perk.name} requires ${unmet.map((check) => check.text).join(', ')}`
}

// The perks the character can take now.
export function availablePerks(perkList: PerkTemplate[], taker: PerkTaker): PerkTemplate[] {
  return perkList.filter((perk) => perkProblem(perkList, perk.name, taker) === null)
}
