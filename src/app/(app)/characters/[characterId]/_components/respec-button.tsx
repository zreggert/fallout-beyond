'use client'

import { useState, useTransition } from 'react'
import { buttonVariants } from '@/components/ui/variant-styles'
import { respecCharacterAction } from '../../_actions/character-actions'

type RespecButtonProps = {
  characterId: string
  name: string
}

// Sends the character back through creation, after a warning. The page only
// shows it for characters that can respec (level 1, for now).
export function RespecButton({ characterId, name }: RespecButtonProps) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function respec() {
    const confirmed = window.confirm(
      `Respec ${name}? Their origin, traits, S.P.E.C.I.A.L., skills and perks are cleared, ` +
        'and you go through character creation again. Gear, caps and notes stay. ' +
        "This can't be undone.",
    )
    if (!confirmed) return

    setError(null)
    startTransition(async () => {
      // On success the action redirects to the wizard, so only errors come back.
      const result = await respecCharacterAction(characterId)
      setError(result.error)
    })
  }

  return (
    <div className="flex items-center gap-2">
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={respec}
        disabled={isPending}
        className={buttonVariants.compact}
      >
        {isPending ? 'Starting respec...' : 'Respec'}
      </button>
    </div>
  )
}
