import { useState, useTransition } from 'react'
import type { SheetChange } from '@/domain/schema/sheet-changes.schema'
import { changeCharacterAction } from '../../_actions/character-actions'

// Saving one sheet change from a client component: the pending state, the
// last error, and a save function. Every editor uses this, so they all
// behave the same way.
export function useSheetChange(characterId: string) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // onSaved runs only when the save worked, e.g. to close a dialog. share
  // also adds a new weapon, armor, gear or ammo entry to the group's list.
  function save(change: SheetChange, onSaved?: () => void, options?: { share?: boolean }) {
    setError(null)
    startTransition(async () => {
      const result = await changeCharacterAction({
        id: characterId,
        change,
        share: options?.share,
      })
      if (result.ok) onSaved?.()
      else setError(result.error)
    })
  }

  return { save, isPending, error, clearError: () => setError(null) }
}
