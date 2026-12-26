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
  // sm: smaller buttons and spacing, for tight spots like the hit locations.
  size?: 'md' | 'sm'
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
  size = 'md',
}: StepperProps) {
  const small = size === 'sm'
  const buttonClass = small ? buttonVariants.stepperSmall : buttonVariants.stepper

  return (
    <div className={`flex items-center ${small ? 'gap-1' : 'gap-3'}`}>
      <button
        type="button"
        onClick={onDecrease}
        disabled={!canDecrease}
        aria-label={`Lower ${label}`}
        className={buttonClass}
      >
        -
      </button>
      {children ?? (
        <span
          className={`w-6 text-center font-bold text-zinc-100 ${small ? 'text-sm' : 'text-lg'}`}
        >
          {value}
        </span>
      )}
      <button
        type="button"
        onClick={onIncrease}
        disabled={!canIncrease}
        aria-label={`Raise ${label}`}
        className={buttonClass}
      >
        +
      </button>
    </div>
  )
}
