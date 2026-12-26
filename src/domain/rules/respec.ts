import { startingSkills, startingSpecial } from './character-creation'
import type { OriginId } from './reference-data'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'

/**
 * Respec: sending a finished character back through the creation wizard to
 * redo its origin, traits, S.P.E.C.I.A.L., skills and perks. Play state stays:
 * gear, caps, notes, XP, rads and injuries. HP and Luck are refilled when the
 * wizard finishes, as they are for a new character.
 */

// Why this character can't respec, or null if it can. Level-ups aren't
// recorded separately yet, so the sheet can't tell creation ranks and perks
// from earned ones. Until they are, only level 1 characters can respec.
export function respecProblem(level: number): string | null {
  return level > 1 ? 'Only level 1 characters can respec for now' : null
}

// The sheet with its creation choices cleared: no chosen traits, arm
// attachments, tags or perks, and S.P.E.C.I.A.L. and skills back at the
// origin's starting values. Everything else is kept.
export function respecSheet(originId: OriginId, sheet: CharacterSheet): CharacterSheet {
  const cleared: CharacterSheet = { ...sheet, traitChoices: [], armAttachments: [], perks: [] }
  return {
    ...cleared,
    special: startingSpecial(originId, cleared),
    ...startingSkills(originId, cleared),
  }
}
