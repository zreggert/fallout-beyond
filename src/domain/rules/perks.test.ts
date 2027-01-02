import { describe, expect, it } from 'vitest'
import type { PerkTemplate } from '@/domain/schema/catalog.schema'
import { createEmptySheet, validateCreation, validateStep } from './character-creation'
import { availablePerks, perkProblem, requirementsText, type PerkTaker } from './perks'

// Made-up perks, so the tests don't depend on the real list.
function makePerk(
  name: string,
  requirements: Partial<PerkTemplate['requirements']> = {},
): PerkTemplate {
  return {
    name,
    maxRank: 1,
    requirements: {
      special: {},
      level: 1,
      levelIncrease: 0,
      notRobot: false,
      cannotHave: [],
      other: '',
      ...requirements,
    },
  }
}

const perkList = [
  makePerk('Napper'),
  makePerk('Lifter', { special: { END: 5, STR: 7 } }),
  makePerk('Veteran', { level: 4 }),
  makePerk('Breather', { notRobot: true }),
  makePerk('Bold', { cannotHave: ['Shy'] }),
  makePerk('Shy', { cannotHave: ['Bold'], other: "GM's permission" }),
]

// Every attribute starts at 5.
function makeTaker(changes: Partial<PerkTaker> = {}): PerkTaker {
  return { origin: 'custom', level: 1, sheet: createEmptySheet(), otherPerks: [], ...changes }
}

function withStrength(STR: number) {
  const sheet = createEmptySheet()
  return { ...sheet, special: { ...sheet.special, STR } }
}

describe('perkProblem', () => {
  it('only names the requirements that are not met', () => {
    expect(perkProblem(perkList, 'Lifter', makeTaker())).toBe('Lifter requires STR 7')
    expect(perkProblem(perkList, 'Lifter', makeTaker({ sheet: withStrength(7) }))).toBeNull()
  })

  it('checks the level', () => {
    expect(perkProblem(perkList, 'Veteran', makeTaker({ level: 3 }))).toBe(
      'Veteran requires Level 4+',
    )
    expect(perkProblem(perkList, 'Veteran', makeTaker({ level: 4 }))).toBeNull()
  })

  it('keeps robots out', () => {
    expect(perkProblem(perkList, 'Breather', makeTaker({ origin: 'mister-handy' }))).toBe(
      'Breather requires not a robot',
    )
    expect(perkProblem(perkList, 'Breather', makeTaker({ origin: 'ghoul' }))).toBeNull()
  })

  it('refuses a perk that clashes with another, or one they already have', () => {
    expect(perkProblem(perkList, 'Bold', makeTaker({ otherPerks: ['shy'] }))).toBe(
      'Bold requires not having Shy',
    )
    expect(perkProblem(perkList, 'Napper', makeTaker({ otherPerks: ['Napper'] }))).toBe(
      'You already have Napper',
    )
  })

  it('refuses a perk that is not listed', () => {
    expect(perkProblem(perkList, 'Liftr', makeTaker())).toBe(
      "Liftr isn't on the perk list. Choose one from the list",
    )
  })
})

describe('availablePerks', () => {
  it('leaves out what the character cannot take', () => {
    const names = availablePerks(perkList, makeTaker({ otherPerks: ['Shy'] })).map((p) => p.name)
    expect(names).toEqual(['Napper', 'Breather'])
  })
})

describe('requirementsText', () => {
  it('lists every requirement, met or not', () => {
    expect(requirementsText(perkList[1], makeTaker())).toBe('STR 7, END 5')
    expect(requirementsText(perkList[5], makeTaker())).toBe("not having Bold, GM's permission")
    expect(requirementsText(perkList[0], makeTaker())).toBe('')
  })
})

describe('the Perk step', () => {
  function draftWith(...names: string[]) {
    const perks = names.map((name) => ({
      id: crypto.randomUUID(),
      name,
      notes: '',
      rank: 1,
      levelTaken: 1,
    }))
    // A Survivor with one trait takes two perks.
    const traitChoices = [{ id: 'fast-shot' as const, attributes: [] }]
    return {
      name: 'Tester',
      origin: 'survivor',
      sheet: { ...createEmptySheet(), traitChoices, perks },
    }
  }

  it('accepts two listed perks the character qualifies for', () => {
    expect(validateStep(3, draftWith('Napper', 'Bold'), perkList)).toBeNull()
  })

  it('checks each perk, and the two against each other', () => {
    expect(validateStep(3, draftWith('Napper', 'Lifter'), perkList)).toBe('Lifter requires STR 7')
    expect(validateStep(3, draftWith('Napper', 'Napper'), perkList)).toBe('You already have Napper')
    expect(validateStep(3, draftWith('Bold', 'Shy'), perkList)).toBe('Bold requires not having Shy')
  })

  it('allows no perks at all when the list is left out', () => {
    expect(validateStep(3, draftWith('Napper', 'Bold'))).toContain("isn't on the perk list")
  })

  it('is checked again before the character is finished', () => {
    const sheet = {
      ...createEmptySheet(),
      // Everything else about this character is valid.
      special: { STR: 6, PER: 6, END: 6, CHA: 6, INT: 6, AGI: 5, LCK: 5 },
      tags: ['Sneak' as const, 'Speech' as const, 'Barter' as const],
      perks: draftWith('Lifter').sheet.perks,
    }
    sheet.skills = {
      ...sheet.skills,
      Sneak: 3,
      Speech: 3,
      Barter: 3,
      Athletics: 3,
      Medicine: 3,
      Science: 3,
      Repair: 3,
    }
    const draft = { name: 'Tester', origin: 'custom', sheet }

    expect(validateCreation(draft, perkList)).toEqual({
      step: 3,
      message: 'Lifter requires STR 7',
    })
  })
})
