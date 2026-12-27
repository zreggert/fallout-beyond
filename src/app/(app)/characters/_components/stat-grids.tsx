import { StatBox } from '@/components/ui/stat-box'
import { getDerivedStats, type TraitAdjustments } from '@/domain/rules/derived-stats'
import { SPECIAL_KEYS } from '@/domain/rules/reference-data'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'

type Special = CharacterSheet['special']

// The seven attributes in one row (two rows on small screens).
export function SpecialGrid({ special }: { special: Special }) {
  return (
    <dl className="grid grid-cols-4 gap-2 sm:grid-cols-7">
      {SPECIAL_KEYS.map((key) => (
        <StatBox key={key} label={key} value={special[key]} />
      ))}
    </dl>
  )
}

type DerivedStatsGridProps = {
  special: Special
  level: number
  // Traits that change Melee Damage or carry weight.
  traits: TraitAdjustments
}

// Stats calculated from S.P.E.C.I.A.L. and level. Never stored, always worked out here.
export function DerivedStatsGrid({ special, level, traits }: DerivedStatsGridProps) {
  const derived = getDerivedStats(special, level, traits)

  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      <StatBox label="Max HP" value={derived.maxHP} />
      <StatBox label="Defense" value={derived.defense} />
      <StatBox label="Initiative" value={derived.initiative} />
      <StatBox label="Melee bonus" value={`+${derived.meleeDamageBonus} CD`} />
      <StatBox label="Carry weight" value={`${derived.carryWeight} lbs`} />
    </dl>
  )
}
