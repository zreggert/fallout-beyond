'use client'

import { useState, useTransition } from 'react'
import { Stepper } from '@/components/ui/stepper'
import type { LocationName } from '@/domain/rules/reference-data'
import type { AdjustableField } from '@/domain/schema/sheet-changes.schema'
import { changeCharacterAction } from '../../_actions/character-actions'

// What a step changes: a sheet tracker, one hit location's HP, or how many of
// an item or ammo there are. It's the sheet change without its amount;
// pressing - or + adds amount -1 or 1.
export type StepTarget =
  | { type: 'adjust'; field: AdjustableField }
  | { type: 'adjustLocationHp'; location: LocationName }
  | { type: 'adjustQuantity'; list: 'items' | 'ammo'; id: string }

type OneStepTrackerProps = {
  characterId: string
  label: string
  value: number
  target: StepTarget
}

// A small - value + that changes by 1, for values that rarely change by more:
// location HP and Poison DR.
export function OneStepTracker({ characterId, label, value, target }: OneStepTrackerProps) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function step(amount: 1 | -1) {
    setError(null)
    startTransition(async () => {
      const result = await changeCharacterAction({
        id: characterId,
        change: { ...target, amount },
      })
      if (!result.ok) setError(result.error)
    })
  }

  return (
    <div className={`flex flex-col items-center ${isPending ? 'opacity-50' : ''}`}>
      <Stepper
        size="sm"
        label={label}
        value={value}
        canDecrease={!isPending && value > 0}
        canIncrease={!isPending}
        onDecrease={() => step(-1)}
        onIncrease={() => step(1)}
      />
      {error && (
        <p role="alert" className="text-center text-[10px] text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
