'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { buttonVariants } from '@/components/ui/variant-styles'
import { shareNpcAction } from '../../_actions/npc-actions'

type ShareNpcButtonProps = {
  npcId: string
  // The bestiary entry this GM shared from this NPC before, if there is one.
  sharedEntryId: string | null
}

function buttonText(isPending: boolean, shared: boolean): string {
  if (isPending) return 'Sharing...'
  return shared ? 'Update shared copy' : 'Share with other GMs'
}

// Shares a copy of the NPC with every GM, or brings the shared copy up to date.
// Changing the NPC later doesn't change the shared copy until it's shared again.
export function ShareNpcButton({ npcId, sharedEntryId }: ShareNpcButtonProps) {
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function share() {
    setMessage(null)
    setError(null)
    startTransition(async () => {
      const result = await shareNpcAction(npcId)
      if (result.error !== null) {
        setError(result.error)
        return
      }
      setMessage(
        result.replaced
          ? 'Your shared copy now matches this NPC.'
          : 'Shared. Other GMs can copy it from the bestiary.',
      )
    })
  }

  return (
    <div className="space-y-3 rounded-lg border border-green-900 bg-zinc-900 p-4">
      <p className="text-sm text-zinc-300">
        {sharedEntryId
          ? "You've shared this NPC. Share it again to replace the shared copy with this version."
          : 'Share a copy in the bestiary, for other GMs to copy into their own NPCs.'}{' '}
        Your GM notes stay private.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={share}
          disabled={isPending}
          className={buttonVariants.secondary}
        >
          {buttonText(isPending, sharedEntryId !== null)}
        </button>
        {sharedEntryId && (
          <Link
            href={`/npcs/bestiary/${sharedEntryId}`}
            className="text-sm text-green-400 underline hover:text-green-300"
          >
            View in the bestiary
          </Link>
        )}
      </div>
      {message && (
        <p role="status" className="text-sm text-green-300">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
