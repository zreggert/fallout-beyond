import { describe, expect, it } from 'vitest'
import { isCount, isWeight } from './number-text'

describe('isCount', () => {
  it('accepts whole numbers of 0 or more', () => {
    expect(['0', '3', '120'].every(isCount)).toBe(true)
  })

  it('refuses an empty box, fractions and negatives', () => {
    expect(['', ' ', '1.5', '-1', 'abc'].some(isCount)).toBe(false)
  })
})

describe('isWeight', () => {
  it('accepts fractions of 0 or more', () => {
    expect(['0', '0.5', '12'].every(isWeight)).toBe(true)
  })

  it('refuses an empty box and negatives', () => {
    expect(['', ' ', '-0.5', 'abc'].some(isWeight)).toBe(false)
  })
})
