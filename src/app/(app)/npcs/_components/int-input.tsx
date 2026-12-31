'use client'

import { useId } from 'react'
import { fieldVariants } from '@/components/ui/variant-styles'
import { useNumberText } from '../_hooks/use-number-text'

type BoxProps = {
  label: string
  value: number | null
  onChange: (value: number | null) => void
  allowEmpty: boolean
  // Small label and box, for grids like S.P.E.C.I.A.L.
  compact?: boolean
  // Read out but not shown, where the row or column already says what it is.
  hideLabel?: boolean
  // Shown under the box, like what the rules suggest.
  hint?: string
}

function labelStyle(compact?: boolean, hideLabel?: boolean): string {
  if (hideLabel) return 'sr-only'
  return compact ? 'mb-1 block text-xs text-zinc-400' : fieldVariants.label
}

function NumberBox({ label, value, onChange, allowEmpty, compact, hideLabel, hint }: BoxProps) {
  const id = useId()
  const { text, change, blur } = useNumberText(value, onChange, allowEmpty)

  return (
    <div>
      <label htmlFor={id} className={labelStyle(compact, hideLabel)}>
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        step={1}
        value={text}
        onChange={(event) => change(event.target.value)}
        onBlur={blur}
        placeholder={allowEmpty ? '–' : undefined}
        className={compact ? fieldVariants.compactInput : fieldVariants.input}
      />
      {hint && <p className="mt-0.5 text-xs text-zinc-500">{hint}</p>}
    </div>
  )
}

type IntInputProps = Omit<BoxProps, 'value' | 'onChange' | 'allowEmpty'> & {
  value: number
  onChange: (value: number) => void
}

// A whole number that's always there, like HP.
export function IntInput({ onChange, ...props }: IntInputProps) {
  return (
    <NumberBox
      {...props}
      allowEmpty={false}
      onChange={(value) => {
        if (value !== null) onChange(value)
      }}
    />
  )
}

type OptionalIntInputProps = Omit<BoxProps, 'allowEmpty'>

// A whole number that can be left empty, for the book's "–": a creature with no
// Guns skill, an attack with no fire rate, a Normal character's Luck points.
export function OptionalIntInput(props: OptionalIntInputProps) {
  return <NumberBox {...props} allowEmpty />
}
