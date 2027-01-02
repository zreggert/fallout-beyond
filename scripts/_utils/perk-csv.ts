import { CREATION_RULES, SPECIAL_KEYS, type SpecialKey } from '@/domain/rules/reference-data'
import { perkTemplateSchema, type PerkTemplate } from '@/domain/schema/catalog.schema'

const COLUMNS = [
  'name',
  'max_rank',
  'special_req',
  'level',
  'level_increase',
  'other_requirements',
] as const
type Column = (typeof COLUMNS)[number]

export type PerkCsvResult = {
  perks: PerkTemplate[]
  // The names of rows that still have a ? to fill in.
  skipped: string[]
  errors: string[]
}

// Turns the spreadsheet's rows (the header first) into perks. Every problem is
// collected with its row number, so they can all be fixed in one go. A row with
// a ? in it isn't finished, so it's skipped.
export function parsePerkRows(rows: string[][]): PerkCsvResult {
  const header = (rows[0] ?? []).map((cell) => cell.trim().toLowerCase())
  const missing = COLUMNS.filter((column) => !header.includes(column))
  if (missing.length > 0) {
    return { perks: [], skipped: [], errors: [`Row 1: missing the columns ${missing.join(', ')}`] }
  }

  const perks: PerkTemplate[] = []
  const skipped: string[] = []
  const errors: string[] = []
  const firstRowByName = new Map<string, number>()

  rows.slice(1).forEach((cells, index) => {
    if (cells.every((cell) => cell.trim() === '')) return
    const row = index + 2 // what the spreadsheet calls it: it counts from 1, header included
    const fail = (message: string) => errors.push(`Row ${row}: ${message}`)

    if (cells.slice(header.length).some((cell) => cell.trim() !== '')) {
      fail('has too many cells. Put quotes around text that contains commas')
      return
    }

    const read = (column: Column) => (cells[header.indexOf(column)] ?? '').trim()
    const readNumber = (column: Column, whenBlank?: number) => {
      const text = read(column)
      if (text === '' && whenBlank !== undefined) return whenBlank
      if (/^\d+$/.test(text)) return Number(text)
      fail(`${column} must be a whole number, not "${text}"`)
      return undefined
    }

    if (cells.some((cell) => cell.trim() === '?')) {
      skipped.push(read('name'))
      return
    }

    const errorsBefore = errors.length
    const name = read('name')
    if (name === '') fail('name is empty')

    const firstRow = firstRowByName.get(name.toLowerCase())
    if (firstRow !== undefined) fail(`"${name}" is already on row ${firstRow}`)
    else if (name !== '') firstRowByName.set(name.toLowerCase(), row)

    const candidate = {
      name,
      maxRank: readNumber('max_rank'),
      requirements: {
        special: parseSpecial(read('special_req'), fail),
        level: readNumber('level', 1),
        levelIncrease: readNumber('level_increase', 0),
        ...parseOther(read('other_requirements')),
      },
    }
    if (errors.length > errorsBefore) return

    // The app's own check, so nothing gets loaded that it would then ignore.
    const parsed = perkTemplateSchema.safeParse(candidate)
    if (parsed.success) perks.push(parsed.data)
    else parsed.error.issues.forEach((issue) => fail(`${issue.path.join('.')}: ${issue.message}`))
  })

  // A misspelled name here would never clash with anything.
  const names = [...perks.map((perk) => perk.name), ...skipped].map((name) => name.toLowerCase())
  for (const perk of perks) {
    for (const name of perk.requirements.cannotHave) {
      if (names.includes(name.toLowerCase())) continue
      errors.push(`${perk.name}: "${name}" in other_requirements isn't a perk in this file`)
    }
  }

  if (perks.length === 0 && errors.length === 0)
    errors.push('There are no finished perks in the file')
  return { perks, skipped, errors }
}

// "Not a robot" and "Can't have <perk>" are rules the app can check. Anything
// else is kept as text to show.
function parseOther(text: string) {
  const cannotHave: string[] = []
  const other: string[] = []
  let notRobot = false

  for (const part of text.split(',').map((piece) => piece.trim())) {
    const clash = /^can['’]t have (.+)$/i.exec(part)?.[1]
    if (part.toLowerCase() === 'not a robot') notRobot = true
    else if (clash) cannotHave.push(clash)
    else if (part !== '') other.push(part)
  }
  return { notRobot, cannotHave, other: other.join(', ') }
}

function isSpecialKey(key: string): key is SpecialKey {
  return SPECIAL_KEYS.some((special) => special === key)
}

// "STR 7, END 6" becomes { STR: 7, END: 6 }. Blank means no requirement.
function parseSpecial(text: string, fail: (message: string) => void) {
  const special: Partial<Record<SpecialKey, number>> = {}
  if (text === '') return special

  for (const part of text.split(',')) {
    const [, key = '', digits = ''] = /^([A-Z]+) *(\d+)$/.exec(part.trim().toUpperCase()) ?? []
    const value = Number(digits)
    if (!isSpecialKey(key)) {
      fail(`can't read "${part.trim()}" in special_req. Write it like STR 7, END 6`)
    } else if (value < 1 || value > CREATION_RULES.specialMax) {
      fail(`${key} in special_req must be from 1 to ${CREATION_RULES.specialMax}`)
    } else if (special[key] !== undefined) {
      fail(`${key} is in special_req twice`)
    } else {
      special[key] = value
    }
  }
  return special
}
