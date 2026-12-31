'use client'

import { useState, useTransition } from 'react'
import { buttonVariants } from '@/components/ui/variant-styles'
import { copyToLibraryAction } from '../../../_actions/npc-actions'

// Copies the entry into this GM's NPCs, where it's theirs to change, and opens
// the copy.
export function CopyEntryButton({ entryId }: { entryId: string }) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function copy() {
    setError(null)
    startTransition(async () => {
      // On success the action opens the copy, so only errors come back.
      const result = await copyToLibraryAction(entryId)
      setError(result.error)
    })
  }

  return (
    <div className="space-y-2 text-right">
      <button type="button" onClick={copy} disabled={isPending} className={buttonVariants.primary}>
        {isPending ? 'Copying...' : 'Copy to my NPCs'}
      </button>
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
