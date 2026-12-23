import { buttonVariants } from './button-variants'

type StepperProps = {
  label: string
  value: number
  canDecrease: boolean
  canIncrease: boolean
  onDecrease: () => void
  onIncrease: () => void
}

// A number with - and + buttons. The caller decides the limits.
export function Stepper({
  label,
  value,
  canDecrease,
  canIncrease,
  onDecrease,
  onIncrease,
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
      <span className="w-6 text-center text-lg font-bold text-zinc-100">{value}</span>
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
