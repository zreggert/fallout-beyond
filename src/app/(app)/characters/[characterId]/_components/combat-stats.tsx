import type { ReactNode } from 'react'
import {
  defense,
  initiative,
  meleeDamageBonus,
  type TraitAdjustments,
} from '@/domain/rules/derived-stats'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'
import { CogBadge } from './cog-badge'

// Melee Damage, Defense and Initiative: worked out from S.P.E.C.I.A.L., never stored.
type CombatStatsProps = {
  special: CharacterSheet['special']
  // For Heavy Handed's extra Melee Damage.
  traits: TraitAdjustments
}

export function CombatStats({ special, traits }: CombatStatsProps) {
  return (
    <dl className="grid grid-cols-3 gap-2">
      <CombatStat label="Melee Damage">
        <span className="flex flex-col items-center leading-none">
          <span className="text-lg">+{meleeDamageBonus(special, traits)}</span>
          <span className="text-[10px] text-zinc-400">CD</span>
        </span>
      </CombatStat>
      <CombatStat label="Defense">{defense(special)}</CombatStat>
      <CombatStat label="Initiative">{initiative(special)}</CombatStat>
    </dl>
  )
}

// A label over a value in a small cog. Stacked, so all three fit side by side
// in a narrow column. justify-end keeps the cogs level when a label wraps to
// two lines: the grid makes every cell as tall as the tallest, and each cell
// stacks its label and cog at the bottom.
function CombatStat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-end gap-1 text-center">
      <dt className="text-[10px] leading-tight font-semibold tracking-wide text-zinc-400 uppercase">
        {label}
      </dt>
      <dd>
        <CogBadge size="sm">{children}</CogBadge>
      </dd>
    </div>
  )
}
