import { specialLimits, specialPointsLeft } from '@/domain/rules/character-creation'
import { traitEffects } from '@/domain/rules/traits'
import {
  SPECIAL_KEYS,
  SPECIAL_NAMES,
  type OriginId,
  type SpecialKey,
} from '@/domain/rules/reference-data'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'
import { Stepper } from '@/components/ui/stepper'
import { DerivedStatsGrid } from './stat-grids'

type Special = CharacterSheet['special']

type SpecialStepProps = {
  origin: OriginId
  // The whole sheet, because trait choices (like Gifted) change the limits.
  sheet: CharacterSheet
  onChange: (special: Special) => void
}

export function SpecialStep({ origin, sheet, onChange }: SpecialStepProps) {
  const { special } = sheet
  const pointsLeft = specialPointsLeft(origin, sheet)

  function adjust(key: SpecialKey, amount: number) {
    onChange({ ...special, [key]: special[key] + amount })
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-zinc-300">
          Points left:{' '}
          <span
            className={`text-lg font-bold ${pointsLeft === 0 ? 'text-green-300' : 'text-amber-300'}`}
          >
            {pointsLeft}
          </span>
        </p>
        <p className="text-xs text-zinc-500">
          Lowering an attribute gives you a point to spend on another.
        </p>
      </div>
      <ul className="divide-y divide-zinc-800">
        {SPECIAL_KEYS.map((key) => {
          const { min, max } = specialLimits(origin, sheet, key)
          const value = special[key]

          return (
            <li key={key} className="flex items-center justify-between py-2">
              <div>
                <span className="font-semibold text-green-300">{SPECIAL_NAMES[key]}</span>
                <span className="ml-2 text-xs text-zinc-500">
                  {min}-{max}
                </span>
              </div>
              <Stepper
                label={SPECIAL_NAMES[key]}
                value={value}
                canDecrease={value > min}
                canIncrease={value < max && pointsLeft > 0}
                onDecrease={() => adjust(key, -1)}
                onIncrease={() => adjust(key, 1)}
              />
            </li>
          )
        })}
      </ul>

      <DerivedStatsGrid special={special} level={1} traits={traitEffects(origin, sheet)} />
    </div>
  )
}
