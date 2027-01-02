import { describe, expect, it } from 'vitest'
import {
  copiedByText,
  creditText,
  matchesSearch,
  sharedByText,
  type BestiarySummary,
} from './bestiary-search'

const RADROACH: BestiarySummary = {
  id: '1',
  name: 'Giant Radroach',
  kind: 'creature',
  typeLine: 'Level 1 · Normal Creature',
  keywords: ['Mutated Insect'],
  sharerName: 'Sam',
  mine: false,
  copyCount: 0,
}

describe('matchesSearch', () => {
  it('matches everything when nothing is typed', () => {
    expect(matchesSearch(RADROACH, '  ', '')).toBe(true)
  })

  it('looks in the name and keywords, ignoring capitals', () => {
    expect(matchesSearch(RADROACH, 'radroach', '')).toBe(true)
    expect(matchesSearch(RADROACH, 'INSECT', '')).toBe(true)
    expect(matchesSearch(RADROACH, 'raider', '')).toBe(false)
  })

  it('keeps only the chosen kind', () => {
    expect(matchesSearch(RADROACH, '', 'creature')).toBe(true)
    expect(matchesSearch(RADROACH, 'radroach', 'character')).toBe(false)
  })
})

describe('sharedByText', () => {
  it('names the sharer, or says it was you', () => {
    expect(sharedByText('Sam', false)).toBe('Shared by Sam')
    expect(sharedByText('Sam', true)).toBe('Shared by you')
    expect(sharedByText(null, false)).toBe('Shared by a GM')
  })
})

describe('copiedByText', () => {
  it('counts the GMs, and says nothing for none', () => {
    expect(copiedByText(0)).toBeNull()
    expect(copiedByText(1)).toBe('Copied by 1 GM')
    expect(copiedByText(3)).toBe('Copied by 3 GMs')
  })
})

describe('creditText', () => {
  it('adds the copies after the sharer when there are any', () => {
    expect(creditText('Sam', false, 0)).toBe('Shared by Sam')
    expect(creditText('Sam', false, 2)).toBe('Shared by Sam · Copied by 2 GMs')
    expect(creditText(null, true, 1)).toBe('Shared by you · Copied by 1 GM')
  })
})
