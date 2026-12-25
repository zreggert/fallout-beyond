import { describe, expect, it } from 'vitest'
import { getDerivedStats } from './derived-stats'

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
