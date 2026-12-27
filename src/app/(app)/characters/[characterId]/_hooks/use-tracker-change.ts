import { useState } from 'react'
import type { AdjustableField } from '@/domain/schema/sheet-changes.schema'
import { useSheetChange } from './use-sheet-change'

// The state and save logic each status tracker needs: the amount being typed,
// the pending save, and the last error. Saving goes through useSheetChange,
// like every other sheet editor.
export function useTrackerChange(characterId: string, field: AdjustableField) {
  const [amountText, setAmountText] = useState('1')
  const { save, isPending, error, clearError } = useSheetChange(characterId)

  // The box holds text so it can be empty while typing; the buttons stay disabled
  // until it's a whole number of at least 1.
  const amount = Number(amountText)
  const amountIsValid = Number.isInteger(amount) && amount >= 1

  function updateAmount(text: string) {
    setAmountText(text)
    clearError()
  }

  function change(direction: 1 | -1) {
    save({ type: 'adjust', field, amount: direction * amount })
  }

  return { amountText, amountIsValid, error, isPending, updateAmount, change }
}

export type TrackerControls = ReturnType<typeof useTrackerChange>
