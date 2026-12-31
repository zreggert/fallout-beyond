'use client'

import { useState, useTransition } from 'react'
import { buttonVariants } from '@/components/ui/variant-styles'
import { deleteNpcAction } from '../../_actions/npc-actions'

type DeleteNpcButtonProps = {
  npcId: string
  name: string
}

// The GM deletes an NPC from their library, after a warning.
export function DeleteNpcButton({ npcId, name }: DeleteNpcButtonProps) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function remove() {
    const confirmed = window.confirm(
      `Delete ${name}? It's taken out of every campaign it's in. ` +
        "A copy you've shared in the bestiary stays. This can't be undone.",
    )
    if (!confirmed) return

    setError(null)
    startTransition(async () => {
      // On success the action redirects to the NPCs page, so only errors come back.
      const result = await deleteNpcAction(npcId)
      setError(result.error)
    })
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={remove} disabled={isPending} className={buttonVariants.danger}>
        {isPending ? 'Deleting...' : 'Delete NPC'}
      </button>
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
