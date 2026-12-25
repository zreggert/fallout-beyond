import { describe, expect, it } from 'vitest'
import { xpForLevel } from './advancement'

describe('xpForLevel', () => {
  it('needs no XP for level 1', () => {
    expect(xpForLevel(1)).toBe(0)
  })

  it('follows the rulebook table', () => {
    expect([2, 3, 4, 5, 6].map(xpForLevel)).toEqual([100, 300, 600, 1000, 1500])
  })
})
