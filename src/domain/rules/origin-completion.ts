import { originOrCustom, tagsAllowed } from './character-creation'
import { CREATION_LEVEL, perkProblem } from './perks'
import { ADVANCEMENT_RULES, CREATION_RULES, SPECIAL_KEYS, type OriginId } from './reference-data'
import type { ChangeResult, CharacterState } from './sheet-changes'
import { characterTraits, traitEffects, validateTraitChoices } from './traits'
import type { PerkTemplate } from '@/domain/schema/catalog.schema'
import type { SheetChange } from '@/domain/schema/sheet-changes.schema'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'

/**
 * Finishing an origin: characters created before origin traits existed may be
 * missing what their origin now asks for. This works out what's missing and
 * applies the player's answers in one go. The sheet's dialog runs it to show
 * problems as the player chooses, and the server runs it again to save.
 */

export type OriginCompletion = Extract<SheetChange, { type: 'completeOrigin' }>

// What a finished character still needs from its origin, or null when
// nothing is missing.
export function originCompletionNeeded(originId: OriginId, sheet: CharacterSheet): string | null {
  const traitProblem = validateTraitChoices(originId, sheet)
  if (traitProblem) return traitProblem

  const { autoTags, limitedTags } = traitEffects(originId, sheet)
  const missingAuto = autoTags.find((skill) => !sheet.tags.includes(skill))
  if (missingAuto) return `${missingAuto} should be one of your tag skills`

  const owed = tagsAllowed(originId, sheet) - sheet.tags.length
  if (owed > 0) return `You have ${owed} more tag skill${owed === 1 ? '' : 's'} to choose`

  for (const list of limitedTags) {
    if (!sheet.tags.some((tag) => list.includes(tag))) {
      return `One of your tag skills should be ${list.join(', ')}`
    }
  }
  return null
}

// How many tag skills the player still picks, once the given choices and any
// automatic tags are counted. The dialog uses it to size the tag picker.
export function tagsToChoose(originId: OriginId, sheet: CharacterSheet): number {
  const { autoTags } = traitEffects(originId, sheet)
  const withAuto = new Set([...sheet.tags, ...autoTags])
  return Math.max(tagsAllowed(originId, sheet) - withAuto.size, 0)
}

// Whether the trait choices themselves are still to be made. Origins with a
// fixed trait (and valid saved choices) skip that part of the dialog.
export function needsTraitChoices(originId: OriginId, sheet: CharacterSheet): boolean {
  return validateTraitChoices(originId, sheet) !== null
}

// The attributes once newly chosen traits' bonuses (Gifted) are added. `before`
// is the saved sheet and `after` the same sheet with the new choices.
export function specialWithNewBonuses(
  originId: OriginId,
  before: CharacterSheet,
  after: CharacterSheet,
): CharacterSheet['special'] {
  const oldBonus = traitEffects(originId, before).specialBonus
  const newBonus = traitEffects(originId, after).specialBonus
  const special = { ...after.special }
  for (const key of SPECIAL_KEYS) special[key] += newBonus[key] - oldBonus[key]
  return special
}

function fail(error: string): ChangeResult {
  return { ok: false, error }
}

// Applies the player's answers. Pure, like applyChange: it returns the new
// state and the event, or what's still wrong.
export function completeOrigin(
  state: CharacterState,
  change: OriginCompletion,
  perkList: PerkTemplate[],
): ChangeResult {
  const origin = originOrCustom(state.origin)
  const before = state.sheet
  if (!originCompletionNeeded(origin, before)) return fail('Your origin is already complete')

  // Trait choices are only taken when they're missing; otherwise the saved
  // ones stay, whatever was sent.
  const choosing = needsTraitChoices(origin, before)
  let sheet: CharacterSheet = choosing
    ? { ...before, traitChoices: change.traitChoices, armAttachments: change.armAttachments }
    : before

  const traitProblem = validateTraitChoices(origin, sheet)
  if (traitProblem) return fail(traitProblem)

  const effects = traitEffects(origin, sheet)

  // New trait bonuses (Gifted) raise attributes now, up to their maximum.
  const special = specialWithNewBonuses(origin, before, sheet)
  for (const key of SPECIAL_KEYS) {
    const max = effects.specialMax[key] ?? CREATION_RULES.specialMax
    if (special[key] > max) return fail(`${key} is already at its maximum of ${max}`)
  }

  // Automatic tags first, then the ones the player picked. Each new tag gets
  // its free ranks, up to the most a skill can have.
  const skillMax = effects.skillMax ?? ADVANCEMENT_RULES.skillMax
  const tags = [...sheet.tags]
  const skills = { ...sheet.skills }
  const newTags = [...effects.autoTags.filter((skill) => !tags.includes(skill))]
  for (const skill of change.newTags) {
    if (tags.includes(skill) || newTags.includes(skill)) return fail(`${skill} is already tagged`)
    if (effects.blockedSkills.includes(skill)) {
      return fail(`${skill} can't be tagged without the Pincer`)
    }
    newTags.push(skill)
  }
  for (const skill of newTags) {
    tags.push(skill)
    skills[skill] = Math.min(skills[skill] + CREATION_RULES.tagBonus, skillMax)
  }
  sheet = { ...sheet, special, tags, skills }

  const allowed = tagsAllowed(origin, sheet)
  if (tags.length < allowed) {
    const left = allowed - tags.length
    return fail(`Choose ${left} more tag skill${left === 1 ? '' : 's'}`)
  }
  if (tags.length > allowed) return fail(`You can only have ${allowed} tag skills`)
  for (const list of effects.limitedTags) {
    if (!tags.some((tag) => list.includes(tag))) {
      return fail(`One of your tag skills must be ${list.join(', ')}`)
    }
  }

  // A Survivor who takes one trait gets an extra perk, taken at level 1.
  if (choosing && effects.extraPerks > 0) {
    if (!change.extraPerk) return fail('Choose your extra perk')
    const otherPerks = sheet.perks.map((perk) => perk.name)
    const taker = { origin, level: CREATION_LEVEL, sheet, otherPerks }
    const problem = perkProblem(perkList, change.extraPerk.name, taker)
    if (problem) return fail(problem)
    sheet = {
      ...sheet,
      perks: [...sheet.perks, { ...change.extraPerk, rank: 1, levelTaken: CREATION_LEVEL }],
    }
  }

  const traitNames = characterTraits(origin, sheet).map((trait) => trait.name)
  const summary = [
    traitNames.length > 0 && `Traits: ${traitNames.join(', ')}`,
    sheet.armAttachments.length > 0 && `Arm attachments: ${sheet.armAttachments.join(', ')}`,
    newTags.length > 0 && `New tags: ${newTags.join(', ')}`,
  ]
    .filter(Boolean)
    .join('. ')

  return {
    ok: true,
    state: { ...state, sheet },
    event: { type: change.type, path: 'origin', oldValue: null, newValue: summary },
  }
}
