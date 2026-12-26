'use client'

import { useState, useTransition } from 'react'
import { Stepper } from '@/components/ui/stepper'
import { fieldVariants, sheetVariants } from '@/components/ui/variant-styles'
import type { AdjustableField } from '@/domain/schema/sheet-changes.schema'
import { changeCharacterAction } from '../../_actions/character-actions'
import { CogBadge } from './cog-badge'
import { type BannerColor, SheetBanner } from './sheet-banner'

type StatusStripProps = {
  characterId: string
  hpCurrent: number
  maxHp: number
  luckCurrent: number
  maxLuck: number
  rads: number
  // Ghouls, Super Mutants and Mister Handys never take rads.
  radsImmune: boolean
  caps: number
}

// The trackers that change most during play, always shown under the header:
// HP, Luck Points, Rads and Caps. Values come from the page, which re-renders
// with the saved character after every change.
export function StatusStrip(props: StatusStripProps) {
  return (
    <section
      aria-label="Status"
      className={`grid grid-cols-2 gap-3 p-2 sm:grid-cols-4 sm:gap-4 sm:p-3 ${sheetVariants.box}`}
    >
      <StatusTracker
        characterId={props.characterId}
        field="hpCurrent"
        label="HP"
        color="green"
        value={props.hpCurrent}
        max={props.maxHp}
      />
      <StatusTracker
        characterId={props.characterId}
        field="luckCurrent"
        label="Luck Points"
        color="violet"
        value={props.luckCurrent}
        max={props.maxLuck}
      />
      <StatusTracker
        characterId={props.characterId}
        field="rads"
        label="Rads"
        color="amber"
        value={props.rads}
        immune={props.radsImmune}
      />
      <StatusTracker
        characterId={props.characterId}
        field="caps"
        label="Caps"
        color="rose"
        value={props.caps}
      />
    </section>
  )
}

type StatusTrackerProps = {
  characterId: string
  field: AdjustableField
  label: string
  color: BannerColor
  value: number
  // A ceiling: "+" is disabled once value reaches it.
  max?: number
  // The character can't take this at all, so the tracker is switched off.
  immune?: boolean
}

// One tracker: a banner, the value in a cog, and - [amount] + below it.
function StatusTracker({
  characterId,
  field,
  label,
  color,
  value,
  max,
  immune = false,
}: StatusTrackerProps) {
  const controls = useTrackerChange(characterId, field)

  return (
    <div className="flex flex-col items-center gap-1 sm:gap-2">
      <SheetBanner color={color} as="p">
        {label}
      </SheetBanner>
      <CogBadge size="sm-lg">
        <span
          className={`flex flex-col items-center leading-none ${controls.isPending ? 'opacity-50' : ''}`}
        >
          <span className="text-lg sm:text-2xl">{value}</span>
          {max !== undefined && (
            <span className="text-[10px] text-zinc-400 sm:text-xs">/ {max}</span>
          )}
        </span>
      </CogBadge>
      {immune ? (
        <p className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">Immune</p>
      ) : (
        <AmountStepper
          label={label}
          controls={controls}
          canDecrease={value > 0}
          canIncrease={max === undefined || value < max}
        />
      )}
      {controls.error && (
        <p role="alert" className="text-center text-xs text-red-400">
          {controls.error}
        </p>
      )}
    </div>
  )
}

// The state and save logic each tracker needs: the amount being typed, the
// pending save, and the last error.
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
