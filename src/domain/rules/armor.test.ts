import { describe, expect, it } from 'vitest'
import { locationDR } from './armor'
import type { Armor } from '@/domain/schema/sheet.schema'

function makeArmor(overrides: Partial<Armor> = {}): Armor {
  return {
    id: crypto.randomUUID(),
    name: 'Leather Chest Piece',
    location: 'Torso',
    physicalDR: 1,
    energyDR: 1,
    radiationDR: 0,
    weight: 3,
    equipped: true,
    ...overrides,
  }
}

describe('locationDR', () => {
  it('is 0 everywhere with no armor', () => {
    expect(locationDR([], 'Head')).toEqual({ physical: 0, energy: 0, radiation: 0 })
  })

  it('adds equipped pieces on the location and pieces that cover everything', () => {
    const armor = [
      makeArmor(),
      makeArmor({ name: 'Vault Suit', location: 'All', physicalDR: 0, radiationDR: 2 }),
      makeArmor({ name: 'Leather Helmet', location: 'Head', physicalDR: 5 }),
    ]

    expect(locationDR(armor, 'Torso')).toEqual({ physical: 1, energy: 2, radiation: 2 })
    expect(locationDR(armor, 'Left Leg')).toEqual({ physical: 0, energy: 1, radiation: 2 })
  })

  it('ignores armor that is not equipped', () => {
    const armor = [makeArmor({ equipped: false })]
    expect(locationDR(armor, 'Torso')).toEqual({ physical: 0, energy: 0, radiation: 0 })
  })
})
