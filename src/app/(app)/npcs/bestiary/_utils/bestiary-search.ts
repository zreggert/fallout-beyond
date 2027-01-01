import type { NpcKind } from '@/domain/rules/reference-data'

// What the bestiary list needs to know about an entry: enough to search and
// show it, without the whole stat block.
export type BestiarySummary = {
  id: string
  name: string
  kind: NpcKind
  typeLine: string
  keywords: string[]
  sharerName: string | null
  mine: boolean
  copyCount: number
}

// Whether an entry matches what the GM typed and the kind they chose ('' for
// both kinds). The text is looked for in the name and keywords, ignoring capitals.
export function matchesSearch(entry: BestiarySummary, query: string, kind: NpcKind | ''): boolean {
  if (kind !== '' && entry.kind !== kind) return false

  const text = query.trim().toLowerCase()
  if (text === '') return true

  return [entry.name, ...entry.keywords].some((value) => value.toLowerCase().includes(text))
}

// "Shared by you", "Shared by Sam", or "Shared by a GM" when there's no name to show.
export function sharedByText(sharerName: string | null, mine: boolean): string {
  if (mine) return 'Shared by you'
  return `Shared by ${sharerName ?? 'a GM'}`
}

// "Copied by 1 GM", "Copied by 3 GMs", or null when nobody has copied it yet.
export function copiedByText(copyCount: number): string | null {
  if (copyCount === 0) return null
  return `Copied by ${copyCount} ${copyCount === 1 ? 'GM' : 'GMs'}`
}

// "Shared by Sam · Copied by 3 GMs", leaving out the copies when there are none.
export function creditText(sharerName: string | null, mine: boolean, copyCount: number): string {
  return [sharedByText(sharerName, mine), copiedByText(copyCount)]
    .filter((part) => part !== null)
    .join(' · ')
}
