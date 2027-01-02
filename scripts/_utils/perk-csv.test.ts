import { describe, expect, it } from 'vitest'
import { parsePerkRows } from './perk-csv'

const HEADER = ['name', 'max_rank', 'special_req', 'level', 'level_increase', 'other_requirements']
const LIFTER = ['Test Lifter', '2', 'STR 7, end 6', '2', '5', 'Not a robot']

describe('parsePerkRows', () => {
  it('reads a full row', () => {
    expect(parsePerkRows([HEADER, LIFTER])).toEqual({
      perks: [
        {
          name: 'Test Lifter',
          maxRank: 2,
          requirements: {
            special: { STR: 7, END: 6 },
            level: 2,
            levelIncrease: 5,
            notRobot: true,
            cannotHave: [],
            other: '',
          },
        },
      ],
      skipped: [],
      errors: [],
    })
  })

  it('treats blank requirements as none, and skips blank rows', () => {
    const { perks, errors } = parsePerkRows([HEADER, [''], ['Test Napper', '1', '', '', '', '']])
    expect(errors).toEqual([])
    expect(perks[0].requirements).toEqual({
      special: {},
      level: 1,
      levelIncrease: 0,
      notRobot: false,
      cannotHave: [],
      other: '',
    })
  })

  it('reports every problem with its spreadsheet row', () => {
    const { perks, errors } = parsePerkRows([
      HEADER,
      LIFTER,
      [''],
      ['Typo', 'two', 'STRR 7', '1', '0', ''],
      ['Range', '1', 'STR 77, PER 5, PER 6', '1', '0', ''],
      ['test lifter', '1', '', '1', '0', ''],
      ['Commas', '1', '', '1', '0', 'one', ' two'],
      ['Zero', '0', '', '1', '0', ''],
    ])
    expect(perks).toHaveLength(1)
    expect(errors).toEqual([
      'Row 4: max_rank must be a whole number, not "two"',
      'Row 4: can\'t read "STRR 7" in special_req. Write it like STR 7, END 6',
      'Row 5: STR in special_req must be from 1 to 10',
      'Row 5: PER is in special_req twice',
      'Row 6: "test lifter" is already on row 2',
      'Row 7: has too many cells. Put quotes around text that contains commas',
      expect.stringMatching(/^Row 8: maxRank: /),
    ])
  })

  it('reads clashing perks, and keeps other text to show', () => {
    const bold = ['Bold', '1', '', '', '', "Can’t have test lifter, GM's permission"]
    const { perks, errors } = parsePerkRows([HEADER, LIFTER, bold])
    expect(errors).toEqual([])
    expect(perks[1].requirements).toMatchObject({
      cannotHave: ['test lifter'],
      other: "GM's permission",
    })

    const typo = ['Bold', '1', '', '', '', "Can't have Test Liftr"]
    expect(parsePerkRows([HEADER, LIFTER, typo]).errors).toEqual([
      'Bold: "Test Liftr" in other_requirements isn\'t a perk in this file',
    ])
  })

  it('skips rows that still have a ? to fill in', () => {
    const unfinished = ['Test Napper', '1', '', '', '', '?']
    const { perks, skipped, errors } = parsePerkRows([HEADER, LIFTER, unfinished])
    expect(perks).toHaveLength(1)
    expect(skipped).toEqual(['Test Napper'])
    expect(errors).toEqual([])
  })

  it('names the missing columns', () => {
    expect(parsePerkRows([['name']]).errors).toEqual([
      'Row 1: missing the columns max_rank, special_req, level, level_increase, other_requirements',
    ])
  })

  it('refuses a file with no perks', () => {
    expect(parsePerkRows([HEADER]).errors).toEqual(['There are no finished perks in the file'])
  })
})
