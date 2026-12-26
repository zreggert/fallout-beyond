import { describe, expect, it } from 'vitest'
import { createEmptySheet, firstCreationStep } from './character-creation'
import { respecProblem, respecSheet } from './respec'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'

// A finished Survivor with Gifted, some choices made, and some play state.
function finishedSheet(): CharacterSheet {
  const sheet = createEmptySheet()
  return {
    ...sheet,
    special: { ...sheet.special, STR: 8, AGI: 7 },
    tags: ['Sneak', 'Speech', 'Barter'],
    skills: { ...sheet.skills, Sneak: 3, Speech: 2, Barter: 2 },
    perks: [{ id: crypto.randomUUID(), name: 'Toughness', notes: '', rank: 1, levelTaken: 1 }],
    traitChoices: [
      { id: 'gifted', attributes: ['STR', 'AGI'] },
      { id: 'fast-shot', attributes: [] },
    ],
    caps: 120,
    rads: 3,
    notes: 'Owes Moira a favor',
    items: [{ id: crypto.randomUUID(), name: 'Stimpak', quantity: 2, weight: 0, notes: '' }],
  }
}

describe('respecSheet', () => {
  it('clears the creation choices back to the starting values', () => {
    const sheet = respecSheet('survivor', finishedSheet())

    expect(sheet.traitChoices).toEqual([])
    expect(sheet.perks).toEqual([])
    expect(sheet.tags).toEqual([])
    expect(sheet.special).toEqual(createEmptySheet().special)
    expect(sheet.skills.Sneak).toBe(0)
  })

  it('keeps gear, caps, notes and trackers', () => {
    const before = finishedSheet()
    const sheet = respecSheet('survivor', before)

    expect(sheet).toMatchObject({
      caps: 120,
      rads: 3,
      notes: before.notes,
      items: before.items,
    })
  })

  it('starts a Ghoul with Survival tagged, as a new Ghoul would', () => {
    const sheet = respecSheet('ghoul', finishedSheet())
    expect(sheet.tags).toEqual(['Survival'])
    expect(sheet.skills.Survival).toBe(2)
  })

  it('reopens on the Origin step when traits are to be chosen again', () => {
    expect(firstCreationStep('survivor', respecSheet('survivor', finishedSheet()))).toBe(0)
    expect(firstCreationStep('ghoul', respecSheet('ghoul', finishedSheet()))).toBe(1)
  })
})

describe('respecProblem', () => {
  it('allows level 1 only, for now', () => {
    expect(respecProblem(1)).toBeNull()
    expect(respecProblem(2)).toBe('Only level 1 characters can respec for now')
  })
})
