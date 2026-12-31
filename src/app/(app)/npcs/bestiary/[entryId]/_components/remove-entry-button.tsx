'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { buttonVariants } from '@/components/ui/variant-styles'
import { removeSharedEntryAction } from '../../../_actions/npc-actions'

type RemoveEntryButtonProps = {
  entryId: string
  name: string
}

// The GM who shared an entry takes it out of the bestiary. Their own NPC, and
// copies other GMs made, stay.
export function RemoveEntryButton({ entryId, name }: RemoveEntryButtonProps) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function remove() {
    const confirmed = window.confirm(
      `Remove ${name} from the bestiary? Your own NPC and any copies other GMs made stay.`,
    )
    if (!confirmed) return

    setError(null)
    startTransition(async () => {
      const result = await removeSharedEntryAction(entryId)
      if (result.error) {
        setError(result.error)
        return
      }
      router.push('/npcs/bestiary')
    })
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={remove} disabled={isPending} className={buttonVariants.danger}>
        {isPending ? 'Removing...' : 'Remove from the bestiary'}
      </button>
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
