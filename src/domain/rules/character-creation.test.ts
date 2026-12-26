import { describe, expect, it } from 'vitest'
import {
  createEmptySheet,
  perksRequired,
  skillLimits,
  specialLimits,
  startingSkills,
  startingSpecial,
  tagsAllowed,
  toggleTag,
  validateStep,
} from './character-creation'
import type { OriginId } from './reference-data'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'

function makeSheet(changes: Partial<CharacterSheet> = {}): CharacterSheet {
  return { ...createEmptySheet(), ...changes }
}

function draft(origin: OriginId, sheet: CharacterSheet) {
  return { name: 'Tester', origin, sheet }
}

const gifted = makeSheet({ traitChoices: [{ id: 'gifted', attributes: ['AGI', 'PER'] }] })

describe('S.P.E.C.I.A.L. with traits', () => {
  it('starts a Super Mutant with +2 STR and END and its own maximums', () => {
    const sheet = makeSheet()

    expect(startingSpecial('super-mutant', sheet)).toMatchObject({ STR: 7, END: 7, INT: 5 })
    expect(specialLimits('super-mutant', sheet, 'STR')).toEqual({ min: 6, max: 12 })
    expect(specialLimits('super-mutant', sheet, 'INT')).toEqual({ min: 4, max: 6 })
  })

  it('raises the two Gifted attributes but not their maximum', () => {
    expect(startingSpecial('survivor', gifted)).toMatchObject({ AGI: 6, PER: 6, STR: 5 })
    expect(specialLimits('survivor', gifted, 'AGI')).toEqual({ min: 5, max: 10 })
  })
})

describe('tags with traits', () => {
  it('allows one extra tag for each tag a trait adds', () => {
    const sheet = makeSheet()

    expect(tagsAllowed('survivor', makeSheet())).toBe(3)
    expect(tagsAllowed('ghoul', sheet)).toBe(4)
    expect(tagsAllowed('brotherhood', sheet)).toBe(4)
    expect(
      tagsAllowed(
        'vault-dweller',
        makeSheet({ traitChoices: [{ id: 'vault-kid', attributes: [] }] }),
      ),
    ).toBe(4)
    expect(
      tagsAllowed('survivor', makeSheet({ traitChoices: [{ id: 'educated', attributes: [] }] })),
    ).toBe(4)
  })

  it('starts a Ghoul with Survival tagged, and keeps it tagged', () => {
    const start = startingSkills('ghoul', makeSheet())
    const sheet = makeSheet(start)

    expect(start.tags).toEqual(['Survival'])
    expect(start.skills.Survival).toBe(2)
    expect(toggleTag('ghoul', sheet, 'Survival')).toBe(sheet)
  })

  it('asks a Ghoul to tag Survival', () => {
    const sheet = makeSheet({ tags: ['Sneak', 'Speech', 'Barter', 'Repair'] })

    expect(validateStep(2, draft('ghoul', sheet))).toBe('Survival must be one of your tag skills')
  })

  it('asks Brotherhood to tag Energy Weapons, Science or Repair', () => {
    const sheet = makeSheet({ tags: ['Sneak', 'Speech', 'Barter', 'Medicine'] })

    expect(validateStep(2, draft('brotherhood', sheet))).toBe(
      'Tag at least one of Energy Weapons, Science, Repair',
    )
  })
})

describe('Mister Handy skills', () => {
  const noPincer = makeSheet({ armAttachments: ['Buzz-Saw', 'Flamer', 'Laser Emitter'] })
  const withPincer = makeSheet({ armAttachments: ['Pincer', 'Flamer', 'Laser Emitter'] })

  it('blocks ranks and tags in Lockpick, Repair and Throwing without the Pincer', () => {
    expect(skillLimits('mister-handy', noPincer, 'Lockpick')).toEqual({ min: 0, max: 0 })
    expect(toggleTag('mister-handy', noPincer, 'Repair')).toBe(noPincer)

    const tagged = makeSheet({ ...noPincer, tags: ['Lockpick', 'Sneak', 'Speech'] })
    expect(validateStep(2, draft('mister-handy', tagged))).toBe(
      "Lockpick can't be tagged without the Pincer",
    )

    const ranked = makeSheet({
      ...noPincer,
      tags: ['Sneak', 'Speech', 'Barter'],
      skills: { ...noPincer.skills, Throwing: 1 },
    })
    expect(validateStep(2, draft('mister-handy', ranked))).toBe(
      "Throwing can't have ranks without the Pincer",
    )
  })

  it('allows those skills with the Pincer', () => {
    expect(skillLimits('mister-handy', withPincer, 'Lockpick')).toEqual({ min: 0, max: 3 })
    expect(toggleTag('mister-handy', withPincer, 'Repair').tags).toContain('Repair')
  })
})

describe('the Origin step', () => {
  it('needs a Survivor to choose two traits, or one and a perk', () => {
    expect(validateStep(0, draft('survivor', makeSheet()))).toBe(
      'Choose 2 traits, or 1 and an extra perk',
    )
    expect(
      validateStep(
        0,
        draft('survivor', makeSheet({ traitChoices: [{ id: 'fast-shot', attributes: [] }] })),
      ),
    ).toBeNull()
  })

  it('needs two different attributes for Gifted', () => {
    const sheet = makeSheet({ traitChoices: [{ id: 'gifted', attributes: ['AGI', 'AGI'] }] })

    expect(validateStep(0, draft('survivor', sheet))).toBe('Pick 2 different attributes for Gifted')
    expect(validateStep(0, draft('survivor', gifted))).toBeNull()
  })

  it('needs a Vault Dweller to choose Vault Kid or Necrotic Post-Human', () => {
    expect(validateStep(0, draft('vault-dweller', makeSheet()))).toBe('Choose 1 trait')
  })

  it('needs Mister Handy to choose three arm attachments', () => {
    const two = makeSheet({ armAttachments: ['Pincer', 'Flamer'] })
    const three = makeSheet({ armAttachments: ['Pincer', 'Flamer', 'Buzz-Saw'] })

    expect(validateStep(0, draft('mister-handy', two))).toBe('Choose 3 arm attachments')
    expect(validateStep(0, draft('mister-handy', three))).toBeNull()
  })

  it('needs nothing more from origins with a fixed trait', () => {
    expect(validateStep(0, draft('ghoul', makeSheet()))).toBeNull()
  })
})

describe('perks with traits', () => {
  it('asks a Survivor with one trait for two perks', () => {
    const oneTrait = makeSheet({ traitChoices: [{ id: 'fast-shot', attributes: [] }] })
    const twoTraits = makeSheet({
      traitChoices: [
        { id: 'fast-shot', attributes: [] },
        { id: 'heavy-handed', attributes: [] },
      ],
    })

    expect(perksRequired('survivor', oneTrait)).toBe(2)
    expect(perksRequired('survivor', twoTraits)).toBe(1)
    expect(validateStep(3, draft('survivor', oneTrait))).toBe('Choose 2 perks')
  })
})
