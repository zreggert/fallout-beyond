import Link from 'next/link'
import { isOriginId } from '@/domain/rules/character-creation'
import { getOrigin } from '@/domain/rules/reference-data'
import type { CharacterSummary } from '@/repositories/_types/character-repository.types'

function originName(origin: string | null): string {
  return isOriginId(origin) ? getOrigin(origin).name : 'No origin'
}

export function CharacterList({ characters }: { characters: CharacterSummary[] }) {
  return (
    <ul className="space-y-3">
      {characters.map((character) => {
        // Drafts go back into the wizard; finished characters open their sheet.
        const href = character.creationComplete
          ? `/characters/${character.id}`
          : `/characters/${character.id}/create`

        return (
          <li key={character.id}>
            <Link
              href={href}
              className="flex items-center justify-between rounded-lg border border-green-900 bg-zinc-900 p-4 hover:border-green-700"
            >
              <div>
                <p className="font-semibold text-green-300">{character.name}</p>
                <p className="text-sm text-zinc-400">
                  {originName(character.origin)} · Level {character.level}
                </p>
              </div>
              {!character.creationComplete && (
                <span className="rounded border border-amber-700 px-2 py-0.5 text-xs text-amber-300">
                  Draft
                </span>
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
