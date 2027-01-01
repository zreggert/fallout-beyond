'use client'

import Link from 'next/link'
import { useState } from 'react'
import { SelectField, TextField } from '@/components/ui/form-fields'
import { NPC_KIND_NAMES, NPC_KINDS, type NpcKind } from '@/domain/rules/reference-data'
import { creditText, matchesSearch, type BestiarySummary } from '../_utils/bestiary-search'

// The bestiary's entries, with a search box and a kind filter that narrow the
// list as the GM types.
export function BestiaryBrowser({ entries }: { entries: BestiarySummary[] }) {
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<NpcKind | ''>('')

  const shown = entries.filter((entry) => matchesSearch(entry, query, kind))

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <TextField label="Search names and keywords" value={query} onChange={setQuery} />
        <SelectField
          label="Kind"
          value={kind}
          options={NPC_KINDS}
          labels={NPC_KIND_NAMES}
          emptyLabel="Both"
          onChange={setKind}
        />
      </div>

      <p className="text-sm text-zinc-500">
        {shown.length} of {entries.length}
      </p>

      {shown.length === 0 ? (
        <p className="text-zinc-400">Nothing matches.</p>
      ) : (
        <ul className="space-y-3">
          {shown.map((entry) => (
            <li key={entry.id}>
              <Link
                href={`/npcs/bestiary/${entry.id}`}
                className="block rounded-lg border border-green-900 bg-zinc-900 p-4 hover:border-green-700"
              >
                <p className="font-semibold text-green-300">{entry.name}</p>
                <p className="text-sm text-zinc-400">{entry.typeLine}</p>
                {entry.keywords.length > 0 && (
                  <p className="mt-1 text-xs text-zinc-500">{entry.keywords.join(', ')}</p>
                )}
                <p className="mt-1 text-xs text-zinc-500">
                  {creditText(entry.sharerName, entry.mine, entry.copyCount)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
