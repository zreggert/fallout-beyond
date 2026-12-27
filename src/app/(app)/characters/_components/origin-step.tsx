import { OriginPicker } from '@/app/(app)/characters/_components/origin-picker'
import { fieldVariants } from '@/components/ui/variant-styles'
import { isOriginId } from '@/domain/rules/character-creation'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'
import { TraitPicker } from './trait-picker'

type OriginStepProps = {
  name: string
  origin: string | null
  savedOrigin: string | null
  sheet: CharacterSheet
  onChange: (changes: { name?: string; origin?: string }) => void
  onSheetChange: (changes: Partial<CharacterSheet>) => void
}

export function OriginStep({
  name,
  origin,
  savedOrigin,
  sheet,
  onChange,
  onSheetChange,
}: OriginStepProps) {
  // A new origin has its own traits, so the old choices are cleared.
  function chooseOrigin(id: string) {
    onChange({ origin: id })
    onSheetChange({ traitChoices: [], armAttachments: [] })
  }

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

      <OriginPicker value={origin} onChange={chooseOrigin} />
      {origin !== savedOrigin && (
        <p className="text-sm text-amber-300">
          Changing your origin resets your traits, S.P.E.C.I.A.L. and skills.
        </p>
      )}
      {isOriginId(origin) && <TraitPicker origin={origin} sheet={sheet} onChange={onSheetChange} />}
    </div>
  )
}
