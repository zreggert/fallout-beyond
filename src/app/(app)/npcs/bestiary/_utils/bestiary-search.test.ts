import { describe, expect, it } from 'vitest'
import { matchesSearch, sharedByText, type BestiarySummary } from './bestiary-search'

const RADROACH: BestiarySummary = {
  id: '1',
  name: 'Giant Radroach',
  kind: 'creature',
  typeLine: 'Level 1 · Normal Creature',
  keywords: ['Mutated Insect'],
  sharerName: 'Sam',
  mine: false,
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
