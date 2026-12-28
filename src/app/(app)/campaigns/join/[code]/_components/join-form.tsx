'use client'

import { useState, useTransition, type SubmitEvent } from 'react'
import { joinCampaignAction } from '@/app/(app)/campaigns/_actions/campaign-actions'
import { buttonVariants, headingVariants } from '@/components/ui/variant-styles'
import { isOriginId } from '@/domain/rules/character-creation'
import { getOrigin } from '@/domain/rules/reference-data'
import type { CharacterSummary } from '@/repositories/_types/character-repository.types'

type JoinFormProps = {
  code: string
  // Only the ones that can join: finished, and not in a campaign.
  characters: CharacterSummary[]
}

function originName(origin: string | null): string {
  return isOriginId(origin) ? getOrigin(origin).name : 'No origin'
}

// Pick which of your characters joins. With only one, it's picked already.
export function JoinForm({ code, characters }: JoinFormProps) {
  const [characterId, setCharacterId] = useState(characters.length === 1 ? characters[0].id : '')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!characterId) return

    setError(null)
    startTransition(async () => {
      // On success the action goes to the campaign's page, so only errors come back.
      const result = await joinCampaignAction({ code, characterId })
      setError(result.error)
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <fieldset className="space-y-2">
        <legend className={headingVariants.section}>Join with</legend>
        {characters.map((character) => (
          <label
            key={character.id}
            className="flex cursor-pointer items-center gap-3 rounded border border-zinc-700 p-3 hover:border-green-700 has-checked:border-green-600"
          >
            <input
              type="radio"
              name="character"
              value={character.id}
              checked={characterId === character.id}
              onChange={() => setCharacterId(character.id)}
              className="accent-green-600"
            />
            <span>
              <span className="block font-semibold text-green-300">{character.name}</span>
              <span className="block text-sm text-zinc-400">
                {originName(character.origin)} · Level {character.level}
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending || !characterId}
        className={`${buttonVariants.primary} w-full`}
      >
        {isPending ? 'Joining...' : 'Join campaign'}
      </button>
    </form>
  )
}
