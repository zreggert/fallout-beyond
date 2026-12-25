'use client'

import { useState, useTransition } from 'react'
import { Stepper } from '@/components/ui/stepper'
import { fieldVariants } from '@/components/ui/variant-styles'
import type { AdjustableField } from '@/domain/schema/sheet-changes.schema'
import { changeCharacterAction } from '../_actions/character-actions'

type StatusTrackersProps = {
  characterId: string
  hpCurrent: number
  maxHp: number
  luckCurrent: number
  maxLuck: number
  rads: number
  caps: number
}

// The Status section of the sheet: HP, Luck, Rads and Caps, each with an
// amount box and -/+ buttons. Values come from the page, which re-renders
// with the saved character after every change.
export function StatusTrackers(props: StatusTrackersProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <Tracker
        characterId={props.characterId}
        field="hpCurrent"
        label="HP"
        value={props.hpCurrent}
        max={props.maxHp}
      />
      <Tracker
        characterId={props.characterId}
        field="luckCurrent"
        label="Luck Points"
        value={props.luckCurrent}
        max={props.maxLuck}
      />
      <Tracker characterId={props.characterId} field="rads" label="Rads" value={props.rads} />
      <Tracker characterId={props.characterId} field="caps" label="Caps" value={props.caps} />
    </div>
  )
}

type TrackerProps = {
  characterId: string
  field: AdjustableField
  label: string
  value: number
  max?: number
}

// One tracker. Type an amount (default 1), then - or + applies it.
function Tracker({ characterId, field, label, value, max }: TrackerProps) {
  const [amountText, setAmountText] = useState('1')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // The box holds text so it can be empty while typing; the buttons stay
  // disabled until it's a whole number of at least 1.
  const amount = Number(amountText)
  const amountIsValid = Number.isInteger(amount) && amount >= 1

  function change(direction: 1 | -1) {
    setError(null)
    startTransition(async () => {
      const result = await changeCharacterAction({
        id: characterId,
        change: { type: 'adjust', field, amount: direction * amount },
      })
      if (!result.ok) setError(result.error)
    })
  }

  return (
    <div className="rounded border border-zinc-800 p-2 text-center">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className={`font-bold text-zinc-100 ${isPending ? 'opacity-50' : ''}`}>
        {max === undefined ? value : `${value} / ${max}`}
      </p>
      <div className="mt-2 flex justify-center">
        <Stepper
          label={label}
          canDecrease={!isPending && amountIsValid && value > 0}
          canIncrease={!isPending && amountIsValid && (max === undefined || value < max)}
          onDecrease={() => change(-1)}
          onIncrease={() => change(1)}
        >
          <input
            type="number"
            inputMode="numeric"
            min={1}
            value={amountText}
            onChange={(event) => {
              setAmountText(event.target.value)
              setError(null)
            }}
            aria-label={`${label} amount`}
            className={fieldVariants.compactInput}
          />
        </Stepper>
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
