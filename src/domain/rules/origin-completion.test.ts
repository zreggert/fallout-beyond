import { describe, expect, it } from 'vitest'
import { createEmptySheet } from './character-creation'
import {
  completeOrigin,
  originCompletionNeeded,
  tagsToChoose,
  type OriginCompletion,
} from './origin-completion'
import type { CharacterState } from './sheet-changes'
import type { PerkTemplate } from '@/domain/schema/catalog.schema'
import { sheetChangeSchema } from '@/domain/schema/sheet-changes.schema'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'

// A finished character from before traits: three tags with their free ranks.
function finished(origin: string, changes: Partial<CharacterSheet> = {}): CharacterState {
  const sheet = createEmptySheet()
  return {
    origin,
    level: 1,
    xp: 0,
    sheet: {
      ...sheet,
      tags: ['Sneak', 'Speech', 'Barter'],
      skills: { ...sheet.skills, Sneak: 2, Speech: 2, Barter: 2 },
      ...changes,
    },
  }
}

const toughness: PerkTemplate = {
  name: 'Toughness',
  maxRank: 1,
  requirements: {
    special: { AGI: 6 },
    level: 1,
    levelIncrease: 0,
    notRobot: false,
    cannotHave: [],
    other: '',
  },
}

type Answers = Omit<OriginCompletion, 'type'>
const nothingChosen: Answers = {
  traitChoices: [],
  armAttachments: [],
  newTags: [],
  extraPerk: null,
}

function complete(state: CharacterState, answers: Partial<Answers> = {}) {
  return completeOrigin(state, { type: 'completeOrigin', ...nothingChosen, ...answers }, [
    toughness,
  ])
}

describe('originCompletionNeeded', () => {
  it('finds what an older character is missing', () => {
    expect(originCompletionNeeded('ghoul', finished('ghoul').sheet)).toBe(
      'Survival should be one of your tag skills',
    )
    expect(originCompletionNeeded('brotherhood', finished('brotherhood').sheet)).toBe(
      'You have 1 more tag skill to choose',
    )
    expect(originCompletionNeeded('survivor', finished('survivor').sheet)).toBe(
      'Choose 2 traits, or 1 and an extra perk',
    )
    expect(originCompletionNeeded('mister-handy', finished('mister-handy').sheet)).toBe(
      'Choose 3 arm attachments',
    )
  })

  it('finds nothing missing for an origin with nothing to add', () => {
    expect(originCompletionNeeded('super-mutant', finished('super-mutant').sheet)).toBeNull()
    expect(originCompletionNeeded('custom', finished('custom').sheet)).toBeNull()
  })
})

describe('completeOrigin', () => {
  it('tags Survival for a Ghoul', () => {
    const ghoul = finished('ghoul')
    expect(tagsToChoose('ghoul', ghoul.sheet)).toBe(0)

    const result = complete(ghoul)
    expect(result.ok && result.state.sheet.tags).toContain('Survival')
    expect(result.ok && result.state.sheet.skills.Survival).toBe(2)
  })

  it("needs Brotherhood's extra tag from its list", () => {
    const initiate = finished('brotherhood')

    expect(complete(initiate, { newTags: ['Medicine'] })).toEqual({
      ok: false,
      error: 'One of your tag skills must be Energy Weapons, Science, Repair',
    })
    const result = complete(initiate, { newTags: ['Science'] })
    expect(result.ok && result.state.sheet.skills.Science).toBe(2)
  })

  it('applies two Survivor traits, Gifted attributes and the Educated tag', () => {
    const result = complete(finished('survivor'), {
      traitChoices: [
        { id: 'gifted', attributes: ['AGI', 'PER'] },
        { id: 'educated', attributes: [] },
      ],
      newTags: ['Medicine'],
    })

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.state.sheet.special).toMatchObject({ AGI: 6, PER: 6, STR: 5 })
    expect(result.state.sheet.tags).toEqual(['Sneak', 'Speech', 'Barter', 'Medicine'])
    expect(result.event).toMatchObject({ type: 'completeOrigin', path: 'origin' })
  })

  it('asks a Survivor with one trait for the extra perk', () => {
    const survivor = finished('survivor')
    const oneTrait = {
      traitChoices: [{ id: 'fast-shot', attributes: [] }],
    } satisfies Partial<Answers>
    const perk = { id: crypto.randomUUID(), name: 'Toughness', notes: '+1 physical DR' }

    expect(complete(survivor, oneTrait)).toEqual({ ok: false, error: 'Choose your extra perk' })
    expect(complete(survivor, { ...oneTrait, extraPerk: perk })).toEqual({
      ok: false,
      error: 'Toughness requires AGI 6',
    })

    // Gifted's bonus counts towards the perk.
    const gifted = [{ id: 'gifted' as const, attributes: ['AGI' as const, 'PER' as const] }]
    const result = complete(survivor, { traitChoices: gifted, extraPerk: perk })
    expect(result.ok && result.state.sheet.perks).toEqual([{ ...perk, rank: 1, levelTaken: 1 }])
  })

  it("won't raise an attribute past its maximum", () => {
    const sheet = createEmptySheet()
    const maxed = finished('survivor', { special: { ...sheet.special, AGI: 10 } })

    expect(
      complete(maxed, {
        traitChoices: [
          { id: 'gifted', attributes: ['AGI', 'PER'] },
          { id: 'fast-shot', attributes: [] },
        ],
      }),
    ).toEqual({ ok: false, error: 'AGI is already at its maximum of 10' })
  })

  it('keeps saved traits for an origin that has a fixed one', () => {
    const result = complete(finished('ghoul'), {
      traitChoices: [{ id: 'gifted', attributes: ['STR', 'AGI'] }],
    })

    expect(result.ok && result.state.sheet.traitChoices).toEqual([])
    expect(result.ok && result.state.sheet.special.STR).toBe(5)
  })

  it('is refused once the origin is complete', () => {
    const done = complete(finished('ghoul'))
    if (!done.ok) throw new Error(done.error)

    expect(complete(done.state)).toEqual({ ok: false, error: 'Your origin is already complete' })
  })

  it('is a sheet change the schema accepts', () => {
    expect(sheetChangeSchema.safeParse({ type: 'completeOrigin', ...nothingChosen }).success).toBe(
      true,
    )
  })
})
