import type { ReactNode } from 'react'
import { buttonVariants } from './variant-styles'

type StepperProps = {
  label: string
  value?: number
  canDecrease: boolean
  canIncrease: boolean
  onDecrease: () => void
  onIncrease: () => void
  // Shown between the buttons in place of the value, e.g. an amount input.
  children?: ReactNode
}

// A number with - and + buttons. The caller decides the limits.
export function Stepper({
  label,
  value,
  canDecrease,
  canIncrease,
  onDecrease,
  onIncrease,
  children,
}: StepperProps) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onDecrease}
        disabled={!canDecrease}
        aria-label={`Lower ${label}`}
        className={buttonVariants.stepper}
      >
        -
      </button>
      {children ?? <span className="w-6 text-center text-lg font-bold text-zinc-100">{value}</span>}
      <button
        type="button"
        onClick={onIncrease}
        disabled={!canIncrease}
        aria-label={`Raise ${label}`}
        className={buttonVariants.stepper}
      >
        +
      </button>
    </div>
  )
}
