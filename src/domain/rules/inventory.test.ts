import { describe, expect, it } from 'vitest'
import { createEmptySheet } from './character-creation'
import { carriedWeight } from './inventory'
import type { Armor, Item, Weapon } from '@/domain/schema/sheet.schema'

const pistol: Weapon = {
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

const helmet: Armor = {
  id: crypto.randomUUID(),
  name: 'Leather Helmet',
  location: 'Head',
  physicalDR: 1,
  energyDR: 1,
  radiationDR: 0,
  weight: 3,
  equipped: false,
}

function item(weight: number, quantity: number): Item {
  return { id: crypto.randomUUID(), name: 'Thing', quantity, weight, notes: '' }
}

describe('carriedWeight', () => {
  it('is 0 with nothing carried', () => {
    expect(carriedWeight(createEmptySheet())).toBe(0)
  })

  it('adds weapons, armor, and items times their quantity', () => {
    const inventory = { weapons: [pistol], armor: [helmet], items: [item(1, 3)] }
    expect(carriedWeight(inventory)).toBe(10)
  })

  it('keeps one decimal place', () => {
    const inventory = { weapons: [], armor: [], items: [item(0.1, 3)] }
    expect(carriedWeight(inventory)).toBe(0.3)
  })
})
