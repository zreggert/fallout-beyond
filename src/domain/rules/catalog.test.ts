import { describe, expect, it } from 'vitest'
import { buildCatalog, findTemplate, toSharedEntry } from './catalog'

const pistol = {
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
} as const

describe('buildCatalog', () => {
  it('groups rows by kind and keeps their order', () => {
    const catalog = buildCatalog([
      { kind: 'ammo', data: { caliber: '10mm' } },
      { kind: 'weapons', data: pistol },
      { kind: 'ammo', data: { caliber: '5.56mm' } },
    ])

    expect(catalog.weapons).toEqual([pistol])
    expect(catalog.ammo).toEqual([{ caliber: '10mm' }, { caliber: '5.56mm' }])
    expect(catalog.armor).toEqual([])
    expect(catalog.items).toEqual([])
  })

  it('leaves out rows with an unknown kind or data that does not fit', () => {
    const catalog = buildCatalog([
      { kind: 'vehicles', data: { name: 'Motorcycle' } },
      { kind: 'weapons', data: { ...pistol, damage: -1 } },
      { kind: 'items', data: { name: 'Stimpak' } },
      { kind: 'items', data: { name: 'Stimpak', weight: 0, notes: 'Heals 4 HP' } },
    ])

    expect(catalog.weapons).toEqual([])
    expect(catalog.items).toEqual([{ name: 'Stimpak', weight: 0, notes: 'Heals 4 HP' }])
  })
})

describe('buildCatalog with perks', () => {
  const perk = {
    name: 'Test Lifter',
    maxRank: 2,
    requirements: {
      special: { STR: 7 },
      level: 2,
      levelIncrease: 5,
      notRobot: false,
      cannotHave: [],
      other: '',
    },
  }

  it('reads perks, and leaves out one with an attribute that does not exist', () => {
    const badRequirements = { ...perk.requirements, special: { STRENGTH: 7 } }
    const catalog = buildCatalog([
      { kind: 'perks', data: perk },
      { kind: 'perks', data: { ...perk, requirements: badRequirements } },
    ])

    expect(catalog.perks).toEqual([perk])
  })
})

describe('toSharedEntry', () => {
  it('drops the sheet id from a weapon', () => {
    const entry = toSharedEntry({
      type: 'addEntry',
      list: 'weapons',
      entry: { id: crypto.randomUUID(), ...pistol },
    })

    expect(entry).toEqual({ kind: 'weapons', name: '10mm Pistol', data: pistol })
  })

  it('drops whether armor is worn and how many items you carry', () => {
    const armor = toSharedEntry({
      type: 'addEntry',
      list: 'armor',
      entry: {
        id: crypto.randomUUID(),
        name: 'Leather Chest Piece',
        location: 'Torso',
        physicalDR: 1,
        energyDR: 1,
        radiationDR: 0,
        weight: 3,
        equipped: true,
      },
    })
    const item = toSharedEntry({
      type: 'addEntry',
      list: 'items',
      entry: { id: crypto.randomUUID(), name: 'Stimpak', quantity: 3, weight: 0, notes: '' },
    })

    expect(armor.data).not.toHaveProperty('equipped')
    expect(armor.data).not.toHaveProperty('id')
    expect(item.data).toEqual({ name: 'Stimpak', weight: 0, notes: '' })
  })

  it('names ammo by its caliber', () => {
    const entry = toSharedEntry({
      type: 'addEntry',
      list: 'ammo',
      entry: { id: crypto.randomUUID(), caliber: '.308', quantity: 20 },
    })

    expect(entry).toEqual({ kind: 'ammo', name: '.308', data: { caliber: '.308' } })
  })
})

describe('findTemplate', () => {
  const calibers = [{ caliber: '10mm' }, { caliber: 'Fusion Cell' }]
  const caliberOf = (ammo: { caliber: string }) => ammo.caliber

  it('matches the whole name, ignoring capitals and spaces at the ends', () => {
    expect(findTemplate(calibers, '  fusion cell ', caliberOf)).toEqual({ caliber: 'Fusion Cell' })
    expect(findTemplate([pistol], '10MM PISTOL', (weapon) => weapon.name)).toBe(pistol)
  })

  it("doesn't match part of a name or an empty box", () => {
    expect(findTemplate(calibers, 'Fusion', caliberOf)).toBeUndefined()
    expect(findTemplate(calibers, '', caliberOf)).toBeUndefined()
  })
})
