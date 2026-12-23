import { specialLimits, specialPointsLeft } from '@/domain/rules/character-creation'
import { getDerivedStats } from '@/domain/rules/derived-stats'
import {
  SPECIAL_KEYS,
  SPECIAL_NAMES,
  type OriginId,
  type SpecialKey,
} from '@/domain/rules/reference-data'
import type { CharacterSheet } from '@/domain/rules/sheet-schema'
import { Stepper } from '@/components/ui/stepper'

type Special = CharacterSheet['special']

type SpecialStepProps = {
  origin: OriginId
  special: Special
  onChange: (special: Special) => void
}

export function SpecialStep({ origin, special, onChange }: SpecialStepProps) {
  const pointsLeft = specialPointsLeft(origin, special)
  const derived = getDerivedStats(special, 1)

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
          const { min, max } = specialLimits(origin, key)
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

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <DerivedStat label="Max HP" value={derived.maxHP} />
        <DerivedStat label="Defense" value={derived.defense} />
        <DerivedStat label="Initiative" value={derived.initiative} />
        <DerivedStat label="Melee Bonus" value={`+${derived.meleeDamageBonus} CD`} />
        <DerivedStat label="Carry Weight" value={`${derived.carryWeight} lbs`} />
      </dl>
    </div>
  )
}

function DerivedStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded border border-zinc-800 p-2 text-center">
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className="font-bold text-zinc-100">{value}</dd>
    </div>
  )
}
