import { originOrCustom } from './character-creation'
import { maxHP, maxLuckPoints } from './derived-stats'
import { traitEffects, type Immunity } from './traits'
import { completeOrigin } from './origin-completion'
import type { PerkTemplate } from '@/domain/schema/catalog.schema'
import type { AdjustableField, SheetChange } from '@/domain/schema/sheet-changes.schema'
import { characterSheetSchema } from '@/domain/schema/sheet.schema'
import type { Ammo, Armor, CharacterSheet, Item, Weapon } from '@/domain/schema/sheet.schema'

/**
 * Sheet changes: every edit made during play is one of these small objects.
 * The server applies them to the latest saved character, so two people's edits
 * combine instead of overwriting each other, and each one is recorded in
 * character_events.
 */

// The part of a character the play rules look at: the sheet plus three table
// columns. Origin never changes during play, but its traits set some limits.
export type CharacterState = {
  origin: string | null
  level: number
  xp: number
  sheet: CharacterSheet
}

// What an event's old and new values can be: a number, notes text, equipped or not, a list entry, or nothing.
export type EventValue = number | string | boolean | Weapon | Armor | Item | Ammo | null

// What gets written to character_events.
export type SheetEvent = {
  type: SheetChange['type']
  path: string
  oldValue: EventValue
  newValue: EventValue
}

export type ChangeResult =
  { ok: true; state: CharacterState; event: SheetEvent } | { ok: false; error: string }

const FIELD_LABELS: Record<AdjustableField, string> = {
  hpCurrent: 'HP',
  luckCurrent: 'Luck points',
  rads: 'Rads',
  caps: 'Caps',
  xp: 'XP',
  poisonDR: 'Poison DR',
}

// The highest a tracker can go. HP and Luck are capped by the character's own
// stats (and traits, for Luck); the others have no maximum.
function maximumFor(field: AdjustableField, state: CharacterState): number {
  if (field === 'hpCurrent') return maxHP(state.sheet.special, state.level)
  if (field === 'luckCurrent') {
    return maxLuckPoints(
      state.sheet.special,
      traitEffects(originOrCustom(state.origin), state.sheet),
    )
  }
  return Number.POSITIVE_INFINITY
}

// Trackers an immunity switches off: an immune character never takes rads,
// and needs no Poison DR.
const IMMUNE_FIELDS: Partial<Record<AdjustableField, Immunity>> = {
  rads: 'Radiation',
  poisonDR: 'Poison',
}

// Spending what you don't have is an error. Damage and corrections just stop at 0.
const CANNOT_GO_NEGATIVE: readonly AdjustableField[] = ['luckCurrent', 'caps']

function readField(state: CharacterState, field: AdjustableField): number {
  return field === 'xp' ? state.xp : state.sheet[field]
}

function writeField(state: CharacterState, field: AdjustableField, value: number): CharacterState {
  if (field === 'xp') return { ...state, xp: value }
  return { ...state, sheet: { ...state.sheet, [field]: value } }
}

// Applies one change. Pure: it returns a new state and the event to record
// and never modifies what it was given.
export function applyChange(
  state: CharacterState,
  change: SheetChange,
  // Only completeOrigin needs it; without it, no perk is allowed.
  perkList: PerkTemplate[] = [],
): ChangeResult {
  switch (change.type) {
    case 'adjust': {
      const { field, amount } = change
      const label = FIELD_LABELS[field]
      const immunity = IMMUNE_FIELDS[field]
      const { immunities } = traitEffects(originOrCustom(state.origin), state.sheet)
      if (immunity && immunities.includes(immunity)) {
        return { ok: false, error: `Immune to ${immunity.toLowerCase()}: ${label} can't change` }
      }

      const oldValue = readField(state, field)
      const wanted = oldValue + amount

      if (wanted < 0 && CANNOT_GO_NEGATIVE.includes(field)) {
        return { ok: false, error: `Not enough ${label}` }
      }

      const newValue = Math.min(Math.max(wanted, 0), maximumFor(field, state))
      if (newValue === oldValue) {
        return { ok: false, error: `${label} can't go any ${amount > 0 ? 'higher' : 'lower'}` }
      }

      return {
        ok: true,
        state: writeField(state, field, newValue),
        event: { type: change.type, path: field, oldValue, newValue },
      }
    }

    case 'adjustLocationHp': {
      const { location, amount } = change
      const oldValue = state.sheet.locationHp[location]
      const newValue = Math.max(oldValue + amount, 0)
      // Raising always changes the value, so this only happens when lowering at 0.
      // The message uses the character's own name for it (Optics on a Mister Handy).
      if (newValue === oldValue) {
        const { locationNames } = traitEffects(originOrCustom(state.origin), state.sheet)
        return { ok: false, error: `${locationNames[location]} HP can't go any lower` }
      }

      const locationHp = { ...state.sheet.locationHp, [location]: newValue }
      return {
        ok: true,
        state: { ...state, sheet: { ...state.sheet, locationHp } },
        event: { type: change.type, path: `locationHp.${location}`, oldValue, newValue },
      }
    }

    case 'setNotes': {
      const oldValue = state.sheet.notes
      if (change.notes === oldValue) return { ok: false, error: 'Notes are unchanged' }

      return {
        ok: true,
        state: { ...state, sheet: { ...state.sheet, notes: change.notes } },
        event: { type: change.type, path: 'notes', oldValue, newValue: change.notes },
      }
    }

    case 'setPerkNotes': {
      const perk = state.sheet.perks.find((p) => p.id === change.perkId)
      if (!perk) return { ok: false, error: 'That perk is no longer on the sheet' }
      if (perk.notes === change.notes) return { ok: false, error: 'Perk notes are unchanged' }

      const perks = state.sheet.perks.map((p) =>
        p.id === change.perkId ? { ...p, notes: change.notes } : p,
      )
      return {
        ok: true,
        state: { ...state, sheet: { ...state.sheet, perks } },
        event: {
          type: change.type,
          path: `perks.${perk.id}.notes`,
          oldValue: perk.notes,
          newValue: change.notes,
        },
      }
    }

    case 'addEntry': {
      const list = state.sheet[change.list]
      if (list.some((entry) => entry.id === change.entry.id)) {
        return { ok: false, error: 'That entry is already on the sheet' }
      }

      return withList(state, change.list, [...list, change.entry], {
        type: change.type,
        path: `${change.list}.${change.entry.id}`,
        oldValue: null,
        newValue: change.entry,
      })
    }

    case 'updateEntry': {
      const list = state.sheet[change.list]
      const existing = list.find((entry) => entry.id === change.entry.id)
      if (!existing) {
        return { ok: false, error: 'That entry is no longer on the sheet' }
      }

      return withList(
        state,
        change.list,
        list.map((entry) => (entry.id === change.entry.id ? change.entry : entry)),
        {
          type: change.type,
          path: `${change.list}.${change.entry.id}`,
          oldValue: existing,
          newValue: change.entry,
        },
      )
    }

    case 'adjustQuantity': {
      const list = state.sheet[change.list]
      const entry = list.find((e) => e.id === change.id)
      if (!entry) return { ok: false, error: 'That entry is no longer on the sheet' }

      const quantity = entry.quantity + change.amount
      if (quantity < 0) {
        const name = 'caliber' in entry ? `${entry.caliber} ammo` : entry.name
        return { ok: false, error: `Not enough ${name}` }
      }

      return withList(
        state,
        change.list,
        list.map((e) => (e.id === change.id ? { ...e, quantity } : e)),
        {
          type: change.type,
          path: `${change.list}.${entry.id}.quantity`,
          oldValue: entry.quantity,
          newValue: quantity,
        },
      )
    }

    case 'completeOrigin':
      return completeOrigin(state, change, perkList)

    case 'setEquipped': {
      const piece = state.sheet.armor.find((p) => p.id === change.id)
      if (!piece) return { ok: false, error: 'That armor is no longer on the sheet' }
      if (piece.equipped === change.equipped) {
        return {
          ok: false,
          error: `${piece.name} is already ${change.equipped ? 'equipped' : 'unequipped'}`,
        }
      }

      const armor = state.sheet.armor.map((p) =>
        p.id === change.id ? { ...p, equipped: change.equipped } : p,
      )
      return {
        ok: true,
        state: { ...state, sheet: { ...state.sheet, armor } },
        event: {
          type: change.type,
          path: `armor.${piece.id}.equipped`,
          oldValue: piece.equipped,
          newValue: change.equipped,
        },
      }
    }

    case 'removeEntry': {
      const list = state.sheet[change.list]
      const existing = list.find((entry) => entry.id === change.id)
      if (!existing) {
        return { ok: false, error: 'That entry is no longer on the sheet' }
      }

      return withList(
        state,
        change.list,
        list.filter((entry) => entry.id !== change.id),
        {
          type: change.type,
          path: `${change.list}.${change.id}`,
          oldValue: existing,
          newValue: null,
        },
      )
    }
  }
}

// Puts a changed weapons, armor, items, or ammo list back into the sheet.
// TypeScript can't tell which list type goes with which name here, so the schema
// checks the finished sheet instead, and gives back a correctyly typed one.
function withList(
  state: CharacterState,
  list: 'weapons' | 'armor' | 'items' | 'ammo',
  entries: unknown[],
  event: SheetEvent,
): ChangeResult {
  const sheet = characterSheetSchema.parse({ ...state.sheet, [list]: entries })
  return { ok: true, state: { ...state, sheet }, event }
}
