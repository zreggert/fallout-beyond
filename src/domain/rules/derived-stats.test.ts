import { describe, expect, it } from 'vitest'
import { createEmptySheet } from './character-creation'
import { carryWeight, getDerivedStats, maxLuckPoints, meleeDamageBonus } from './derived-stats'
import { traitEffects } from './traits'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'

function makeSheet(changes: Partial<CharacterSheet> = {}): CharacterSheet {
  return { ...createEmptySheet(), ...changes }
}

describe('getDerivedStats', () => {
  it('calculates stats for a level 3 character', () => {
    const special = { STR: 9, PER: 6, END: 7, CHA: 4, INT: 5, AGI: 9, LCK: 5 }

    expect(getDerivedStats(special, 3)).toEqual({
      maxHP: 14,
      defense: 2,
      initiative: 15,
      meleeDamageBonus: 2,
      carryWeight: 240,
    })
  })
})

describe('derived stats with traits', () => {
  const special = { STR: 7, PER: 5, END: 5, CHA: 5, INT: 5, AGI: 5, LCK: 6 }

  it('uses the normal rules when no traits are given', () => {
    expect(carryWeight(special)).toBe(220)
    expect(meleeDamageBonus(special)).toBe(1)
    expect(maxLuckPoints(special)).toBe(6)
  })

  it('applies Small Frame, Mister Handy, Heavy Handed and Gifted', () => {
    const smallFrame = traitEffects(
      'survivor',
      makeSheet({ traitChoices: [{ id: 'small-frame', attributes: [] }] }),
    )
    const handy = traitEffects('mister-handy', makeSheet())
    const heavyAndGifted = traitEffects(
      'survivor',
      makeSheet({
        traitChoices: [
          { id: 'heavy-handed', attributes: [] },
          { id: 'gifted', attributes: ['STR', 'AGI'] },
        ],
      }),
    )

    expect(carryWeight(special, smallFrame)).toBe(185)
    expect(carryWeight(special, handy)).toBe(150)
    expect(meleeDamageBonus(special, heavyAndGifted)).toBe(2)
    expect(maxLuckPoints(special, heavyAndGifted)).toBe(5)
  })
})
