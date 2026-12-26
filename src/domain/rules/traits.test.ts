import { describe, expect, it } from 'vitest'
import { createEmptySheet } from './character-creation'
import { characterTraits, traitEffects } from './traits'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'

function makeSheet(changes: Partial<CharacterSheet> = {}): CharacterSheet {
  return { ...createEmptySheet(), ...changes }
}

describe('fixed traits', () => {
  it('gives a Ghoul Survival as a tag and radiation immunity', () => {
    const effects = traitEffects('ghoul', makeSheet())

    expect(effects.autoTags).toEqual(['Survival'])
    expect(effects.immunities).toEqual(['Radiation'])
    expect(effects.extraTags).toBe(0)
  })

  it('gives a Super Mutant its attribute changes, skill cap and immunities', () => {
    const effects = traitEffects('super-mutant', makeSheet())

    expect(effects.specialBonus).toMatchObject({ STR: 2, END: 2, INT: 0 })
    expect(effects.specialMax).toEqual({ STR: 12, END: 12, INT: 6, CHA: 6 })
    expect(effects.skillMax).toBe(4)
    expect(effects.immunities).toEqual(['Radiation', 'Poison'])
  })

  it('limits the Brotherhood extra tag to three skills', () => {
    expect(traitEffects('brotherhood', makeSheet()).limitedTags).toEqual([
      ['Energy Weapons', 'Science', 'Repair'],
    ])
  })

  it('ignores trait choices for an origin that has a fixed trait', () => {
    const sheet = makeSheet({ traitChoices: [{ id: 'gifted', attributes: ['STR', 'AGI'] }] })

    expect(characterTraits('ghoul', sheet).map((t) => t.id)).toEqual(['necrotic-post-human'])
    expect(traitEffects('ghoul', sheet).specialBonus.STR).toBe(0)
  })
})

describe('Mister Handy', () => {
  it('has a fixed carry weight and robot hit locations', () => {
    const effects = traitEffects('mister-handy', makeSheet({ armAttachments: ['Pincer'] }))

    expect(effects.carryWeight).toEqual({ base: 150, perStr: 0 })
    expect(effects.locationNames.Head).toBe('Optics')
    expect(effects.locationNames['Right Leg']).toBe('Thruster')
    expect(effects.armAttachments).toBe(3)
    expect(effects.blockedSkills).toEqual([])
  })

  it('cannot use Lockpick, Repair or Throwing without the Pincer', () => {
    const sheet = makeSheet({ armAttachments: ['Buzz-Saw', 'Flamer', 'Laser Emitter'] })

    expect(traitEffects('mister-handy', sheet).blockedSkills).toEqual([
      'Lockpick',
      'Repair',
      'Throwing',
    ])
  })

  it('keeps human location names for everyone else', () => {
    expect(traitEffects('survivor', makeSheet()).locationNames.Head).toBe('Head')
  })
})

describe('chosen traits', () => {
  it('adds up two Survivor traits', () => {
    const sheet = makeSheet({
      traitChoices: [
        { id: 'gifted', attributes: ['AGI', 'PER'] },
        { id: 'heavy-handed', attributes: [] },
      ],
    })
    const effects = traitEffects('survivor', sheet)

    expect(effects.specialBonus).toMatchObject({ AGI: 1, PER: 1, STR: 0 })
    expect(effects.maxLuck).toBe(-1)
    expect(effects.meleeDamage).toBe(1)
    expect(effects.extraPerks).toBe(0)
  })

  it('gives a Survivor with one trait an extra perk', () => {
    const sheet = makeSheet({ traitChoices: [{ id: 'small-frame', attributes: [] }] })
    const effects = traitEffects('survivor', sheet)

    expect(effects.carryWeight).toEqual({ base: 150, perStr: 5 })
    expect(effects.extraPerks).toBe(1)
  })

  it('ignores choices the origin does not offer, and repeats', () => {
    const sheet = makeSheet({
      traitChoices: [
        { id: 'educated', attributes: [] },
        { id: 'educated', attributes: [] },
      ],
    })

    expect(characterTraits('vault-dweller', sheet)).toEqual([])
    expect(characterTraits('survivor', sheet).map((t) => t.id)).toEqual(['educated'])
  })

  it('lets a Vault Dweller be a ghoul instead of a Vault Kid', () => {
    const kid = traitEffects(
      'vault-dweller',
      makeSheet({ traitChoices: [{ id: 'vault-kid', attributes: [] }] }),
    )
    const ghoul = traitEffects(
      'vault-dweller',
      makeSheet({ traitChoices: [{ id: 'necrotic-post-human', attributes: [] }] }),
    )

    expect(kid.extraTags).toBe(1)
    expect(kid.autoTags).toEqual([])
    expect(ghoul.extraTags).toBe(0)
    expect(ghoul.autoTags).toEqual(['Survival'])
    expect(ghoul.immunities).toEqual(['Radiation'])
  })
})
