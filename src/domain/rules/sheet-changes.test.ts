import { beforeEach, describe, expect, it } from 'vitest'
import { createEmptySheet } from './character-creation'
import { characterSheetSchema, type Item, type Weapon } from '@/domain/schema/sheet.schema'
import { applyChange, type CharacterState } from './sheet-changes'
import { sheetChangeSchema } from '@/domain/schema/sheet-changes.schema'

// A level 1 character with END 6 and LCK 6, so max HP is 12 and max Luck is 6.
function makeState(): CharacterState {
  const sheet = createEmptySheet()
  return {
    origin: 'survivor',
    level: 1,
    xp: 0,
    sheet: {
      ...sheet,
      special: { ...sheet.special, END: 6, LCK: 6 },
      hpCurrent: 12,
      luckCurrent: 6,
      caps: 50,
    },
  }
}

function makeItem(overrides: Partial<Item> = {}): Item {
  return {
    id: crypto.randomUUID(),
    name: 'Stimpak',
    quantity: 2,
    weight: 0,
    notes: '',
    ...overrides,
  }
}

let state: CharacterState
beforeEach(() => {
  state = makeState()
})

describe('adjust', () => {
  it('takes damage and records old and new HP', () => {
    const result = applyChange(state, { type: 'adjust', field: 'hpCurrent', amount: -3 })

    expect(result).toEqual({
      ok: true,
      state: { ...state, sheet: { ...state.sheet, hpCurrent: 9 } },
      event: { type: 'adjust', path: 'hpCurrent', oldValue: 12, newValue: 9 },
    })
  })

  it('stops HP at 0 instead of going negative', () => {
    const result = applyChange(state, { type: 'adjust', field: 'hpCurrent', amount: -50 })
    expect(result.ok && result.state.sheet.hpCurrent).toBe(0)
  })

  it('caps healing at max HP', () => {
    const hurt = { ...state, sheet: { ...state.sheet, hpCurrent: 10 } }
    const result = applyChange(hurt, { type: 'adjust', field: 'hpCurrent', amount: 5 })
    expect(result.ok && result.state.sheet.hpCurrent).toBe(12)
  })

  it('refuses a change that does nothing', () => {
    const result = applyChange(state, { type: 'adjust', field: 'hpCurrent', amount: 1 })
    expect(result).toEqual({ ok: false, error: "HP can't go any higher" })
  })

  it('refuses to spend Luck you do not have', () => {
    const result = applyChange(state, { type: 'adjust', field: 'luckCurrent', amount: -7 })
    expect(result).toEqual({ ok: false, error: 'Not enough Luck points' })
  })

  it('refuses to spend caps you do not have', () => {
    const result = applyChange(state, { type: 'adjust', field: 'caps', amount: -51 })
    expect(result).toEqual({ ok: false, error: 'Not enough Caps' })
  })

  it('adds XP to the xp column, not the sheet', () => {
    const result = applyChange(state, { type: 'adjust', field: 'xp', amount: 150 })
    expect(result.ok && result.state.xp).toBe(150)
    expect(result.ok && result.event.path).toBe('xp')
  })

  it('does not modify the state it was given', () => {
    const before = structuredClone(state)
    applyChange(state, { type: 'adjust', field: 'hpCurrent', amount: -3 })
    expect(state).toEqual(before)
  })
})

describe('poison DR and location HP', () => {
  it('raises and lowers poison DR, stopping at 0', () => {
    const raised = applyChange(state, { type: 'adjust', field: 'poisonDR', amount: 2 })
    expect(raised.ok && raised.state.sheet.poisonDR).toBe(2)

    const lowered = applyChange(state, { type: 'adjust', field: 'poisonDR', amount: -5 })
    expect(lowered).toEqual({ ok: false, error: "Poison DR can't go any lower" })
  })

  it('changes one location and records it', () => {
    const result = applyChange(state, { type: 'adjustLocationHp', location: 'Left Arm', amount: 3 })

    expect(result).toEqual({
      ok: true,
      state: {
        ...state,
        sheet: { ...state.sheet, locationHp: { ...state.sheet.locationHp, 'Left Arm': 3 } },
      },
      event: { type: 'adjustLocationHp', path: 'locationHp.Left Arm', oldValue: 0, newValue: 3 },
    })
  })

  it('refuses to lower a location that is already at 0', () => {
    const result = applyChange(state, { type: 'adjustLocationHp', location: 'Head', amount: -1 })
    expect(result).toEqual({ ok: false, error: "Head HP can't go any lower" })
  })

  it('fills in fields for a sheet saved before they existed', () => {
    const olderSheet: Record<string, unknown> = { ...state.sheet }
    delete olderSheet.poisonDR
    delete olderSheet.locationHp
    delete olderSheet.ammo
    const parsed = characterSheetSchema.parse(olderSheet)

    expect(parsed.poisonDR).toBe(0)
    expect(parsed.ammo).toEqual([])
    expect(parsed.locationHp).toEqual({
      Head: 0,
      Torso: 0,
      'Left Arm': 0,
      'Right Arm': 0,
      'Left Leg': 0,
      'Right Leg': 0,
    })
  })
})

describe('notes', () => {
  it('replaces the notes', () => {
    const result = applyChange(state, { type: 'setNotes', notes: 'Owes Moira 20 caps' })
    expect(result.ok && result.state.sheet.notes).toBe('Owes Moira 20 caps')
    expect(result.ok && result.event).toEqual({
      type: 'setNotes',
      path: 'notes',
      oldValue: '',
      newValue: 'Owes Moira 20 caps',
    })
  })

  it('updates the notes on one perk', () => {
    const perkId = crypto.randomUUID()
    const withPerk = {
      ...state,
      sheet: {
        ...state.sheet,
        perks: [{ id: perkId, name: 'Toughness', rank: 1, notes: '', levelTaken: 1 }],
      },
    }
    const result = applyChange(withPerk, { type: 'setPerkNotes', perkId, notes: '+1 DR' })
    expect(result.ok && result.state.sheet.perks[0].notes).toBe('+1 DR')
    expect(result.ok && result.event.path).toBe(`perks.${perkId}.notes`)
  })
})

describe('list entries', () => {
  it('adds, updates and removes an item', () => {
    const item = makeItem()

    const added = applyChange(state, { type: 'addEntry', list: 'items', entry: item })
    expect(added.ok && added.state.sheet.items).toEqual([item])
    if (!added.ok) return

    const used = { ...item, quantity: 1 }
    const updated = applyChange(added.state, { type: 'updateEntry', list: 'items', entry: used })
    expect(updated.ok && updated.state.sheet.items).toEqual([used])
    expect(updated.ok && updated.event).toMatchObject({ oldValue: item, newValue: used })
    if (!updated.ok) return

    const removed = applyChange(updated.state, { type: 'removeEntry', list: 'items', id: item.id })
    expect(removed.ok && removed.state.sheet.items).toEqual([])
    expect(removed.ok && removed.event).toMatchObject({ oldValue: used, newValue: null })
  })

  it('adds ammo to its own list', () => {
    const ammo = { id: crypto.randomUUID(), caliber: '10mm', quantity: 24 }
    const result = applyChange(state, { type: 'addEntry', list: 'ammo', entry: ammo })
    expect(result.ok && result.state.sheet.ammo).toEqual([ammo])
  })

  it('refuses to add the same entry twice', () => {
    const item = makeItem()
    const once = applyChange(state, { type: 'addEntry', list: 'items', entry: item })
    if (!once.ok) throw new Error('first add failed')
    const twice = applyChange(once.state, { type: 'addEntry', list: 'items', entry: item })
    expect(twice).toEqual({ ok: false, error: 'That entry is already on the sheet' })
  })

  it('refuses to update or remove an entry that is not there', () => {
    const item = makeItem()
    expect(applyChange(state, { type: 'updateEntry', list: 'items', entry: item }).ok).toBe(false)
    expect(applyChange(state, { type: 'removeEntry', list: 'items', id: item.id }).ok).toBe(false)
  })
})

describe('quantities and equipping', () => {
  it('spends ammo and records the old and new quantity', () => {
    const ammo = { id: crypto.randomUUID(), caliber: '10mm', quantity: 24 }
    const withAmmo = { ...state, sheet: { ...state.sheet, ammo: [ammo] } }

    const result = applyChange(withAmmo, {
      type: 'adjustQuantity',
      list: 'ammo',
      id: ammo.id,
      amount: -6,
    })

    expect(result.ok && result.state.sheet.ammo).toEqual([{ ...ammo, quantity: 18 }])
    expect(result.ok && result.event).toEqual({
      type: 'adjustQuantity',
      path: `ammo.${ammo.id}.quantity`,
      oldValue: 24,
      newValue: 18,
    })
  })

  it('refuses to use more than there is', () => {
    const item = makeItem({ quantity: 1 })
    const withItem = { ...state, sheet: { ...state.sheet, items: [item] } }

    const result = applyChange(withItem, {
      type: 'adjustQuantity',
      list: 'items',
      id: item.id,
      amount: -2,
    })
    expect(result).toEqual({ ok: false, error: 'Not enough Stimpak' })
  })

  it('equips and unequips armor', () => {
    const piece = {
      id: crypto.randomUUID(),
      name: 'Leather Helmet',
      location: 'Head' as const,
      physicalDR: 1,
      energyDR: 1,
      radiationDR: 0,
      weight: 3,
      equipped: false,
    }
    const withArmor = { ...state, sheet: { ...state.sheet, armor: [piece] } }

    const equipped = applyChange(withArmor, { type: 'setEquipped', id: piece.id, equipped: true })
    expect(equipped.ok && equipped.state.sheet.armor[0].equipped).toBe(true)

    const again = applyChange(withArmor, { type: 'setEquipped', id: piece.id, equipped: false })
    expect(again).toEqual({ ok: false, error: 'Leather Helmet is already unequipped' })
  })
})

describe('sheetChangeSchema', () => {
  const weapon: Weapon = {
    id: crypto.randomUUID(),
    name: '10mm Pistol',
    skill: 'Small Guns',
    damage: 4,
    damageType: 'Physical',
    effects: '',
    fireRate: 2,
    range: 'Close',
    qualities: 'Close Quarters, Reliable',
    ammo: '10mm',
    weight: 4,
  }

  it('accepts a valid change', () => {
    expect(
      sheetChangeSchema.safeParse({ type: 'addEntry', list: 'weapons', entry: weapon }).success,
    ).toBe(true)
  })

  it('rejects a weapon added to the armor list', () => {
    expect(
      sheetChangeSchema.safeParse({ type: 'addEntry', list: 'armor', entry: weapon }).success,
    ).toBe(false)
  })

  it('rejects adjusting a field players cannot edit', () => {
    expect(sheetChangeSchema.safeParse({ type: 'adjust', field: 'level', amount: 1 }).success).toBe(
      false,
    )
  })

  it('rejects an amount of 0 or a fraction', () => {
    expect(sheetChangeSchema.safeParse({ type: 'adjust', field: 'caps', amount: 0 }).success).toBe(
      false,
    )
    expect(
      sheetChangeSchema.safeParse({ type: 'adjust', field: 'caps', amount: 1.5 }).success,
    ).toBe(false)
  })

  it('rejects unknown change types', () => {
    expect(sheetChangeSchema.safeParse({ type: 'setSpecial', key: 'STR', value: 10 }).success).toBe(
      false,
    )
  })
})

describe('traits during play', () => {
  it('caps Luck points 1 below Luck for a Gifted Survivor', () => {
    const gifted: CharacterState = {
      ...state,
      sheet: {
        ...state.sheet,
        luckCurrent: 4,
        traitChoices: [{ id: 'gifted', attributes: ['STR', 'AGI'] }],
      },
    }
    const result = applyChange(gifted, { type: 'adjust', field: 'luckCurrent', amount: 3 })

    expect(result.ok && result.state.sheet.luckCurrent).toBe(5)
  })

  it('refuses rads for a Ghoul and Poison DR for a Super Mutant', () => {
    const ghoul = applyChange(
      { ...state, origin: 'ghoul' },
      { type: 'adjust', field: 'rads', amount: 2 },
    )
    const mutant = applyChange(
      { ...state, origin: 'super-mutant' },
      { type: 'adjust', field: 'poisonDR', amount: 1 },
    )

    expect(ghoul).toEqual({ ok: false, error: "Immune to radiation: Rads can't change" })
    expect(mutant).toEqual({ ok: false, error: "Immune to poison: Poison DR can't change" })
  })

  it("uses a Mister Handy's own location names in messages", () => {
    const result = applyChange(
      { ...state, origin: 'mister-handy' },
      { type: 'adjustLocationHp', location: 'Head', amount: -1 },
    )

    expect(result).toEqual({ ok: false, error: "Optics HP can't go any lower" })
  })
})
