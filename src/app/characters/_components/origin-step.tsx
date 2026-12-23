import { OriginPicker } from '@/app/characters/_components/origin-picker'
import { fieldVariants } from '@/components/ui/variant-styles'

type OriginStepProps = {
  name: string
  origin: string | null
  savedOrigin: string | null
  onChange: (changes: { name?: string; origin?: string }) => void
}

export function OriginStep({ name, origin, savedOrigin, onChange }: OriginStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="name" className={fieldVariants.label}>
          Name
        </label>
        <input
          id="name"
          value={name}
          onChange={(event) => onChange({ name: event.target.value })}
          maxLength={100}
          autoComplete="off"
          className={fieldVariants.input}
        />
      </div>

      <OriginPicker value={origin} onChange={(id) => onChange({ origin: id })} />
      {origin !== savedOrigin && (
        <p className="text-sm text-amber-300">
          Changing your origin resets your S.P.E.C.I.A.L choices
        </p>
      )}
    </div>
  )
}
