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
  xp: number
  nextLevelXp: number
}

// The Status section of the sheet: HP, Luck, Rads, Caps and XP, each with an
// amount box and -/+ buttons. Values come from the page, which re-renders
// with the saved character after every change.
export function StatusTrackers(props: StatusTrackersProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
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
      <Tracker
        characterId={props.characterId}
        field="xp"
        label="XP"
        value={props.xp}
        target={props.nextLevelXp}
      />
    </div>
  )
}

type TrackerProps = {
  characterId: string
  field: AdjustableField
  label: string
  value: number
  // A ceiling: "+" is disabled once value reaches it.
  max?: number
  // A goal to show, like XP for the next level. Doesn't limit the value.
  target?: number
}

// One tracker. Type an amount (default 1), then - or + applies it.
function Tracker({ characterId, field, label, value, max, target }: TrackerProps) {
  const controls = useTrackerChange(characterId, field)
  const shownLimit = max ?? target

  return (
    <div className="rounded border border-zinc-800 p-2 text-center">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className={`font-bold text-zinc-100 ${controls.isPending ? 'opacity-50' : ''}`}>
        {shownLimit === undefined ? value : `${value} / ${shownLimit}`}
      </p>
      <div className="mt-2 flex justify-center">
        <AmountStepper
          label={label}
          controls={controls}
          canDecrease={value > 0}
          canIncrease={max === undefined || value < max}
        />
      </div>
      {controls.error && (
        <p role="alert" className="mt-1 text-xs text-red-400">
          {controls.error}
        </p>
      )}
    </div>
  )
}

// The state and save logic every tracker shares: the amount being typed, the pending
// save, and the last error.
function useTrackerChange(characterId: string, field: AdjustableField) {
  const [amountText, setAmountText] = useState('1')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // The box holds text so it can be empty while typing; the buttons stay disabled
  // until it's a whole number of at least 1.
  const amount = Number(amountText)
  const amountIsValid = Number.isInteger(amount) && amount >= 1

  function updateAmount(text: string) {
    setAmountText(text)
    setError(null)
  }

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

  return { amountText, amountIsValid, error, isPending, updateAmount, change }
}

type TrackerControls = ReturnType<typeof useTrackerChange>

type AmountStepperProps = {
  label: string
  controls: TrackerControls
  canDecrease: boolean
  canIncrease: boolean
}

// - [amount] + : the Stepper with an amount box in the middle. The caller
// passes its own limits; this adds "not while saving" and "only a valid amount".
function AmountStepper({ label, controls, canDecrease, canIncrease }: AmountStepperProps) {
  const ready = !controls.isPending && controls.amountIsValid

  return (
    <Stepper
      label={label}
      canDecrease={ready && canDecrease}
      canIncrease={ready && canIncrease}
      onDecrease={() => controls.change(-1)}
      onIncrease={() => controls.change(1)}
    >
      <input
        type="number"
        inputMode="numeric"
        min={1}
        value={controls.amountText}
        onChange={(event) => controls.updateAmount(event.target.value)}
        aria-label={`${label} amount`}
        className={fieldVariants.compactInput}
      />
    </Stepper>
  )
}
