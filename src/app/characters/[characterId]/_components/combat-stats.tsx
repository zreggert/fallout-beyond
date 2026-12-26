import type { ReactNode } from 'react'
import { defense, initiative, meleeDamageBonus } from '@/domain/rules/derived-stats'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'
import { CogBadge } from './cog-badge'

// Melee Damage, Defense and Initiative: worked out from S.P.E.C.I.A.L., never stored.
export function CombatStats({ special }: { special: CharacterSheet['special'] }) {
  return (
    <dl className="grid grid-cols-3 gap-2">
      <CombatStat label="Melee Damage">
        <span className="flex flex-col items-center leading-none">
          <span className="text-xl">+{meleeDamageBonus(special)}</span>
          <span className="text-[10px] text-zinc-400">CD</span>
        </span>
      </CombatStat>
      <CombatStat label="Defense">{defense(special)}</CombatStat>
      <CombatStat label="Initiative">{initiative(special)}</CombatStat>
    </dl>
  )
}

// A label over a value in a cog.
function CombatStat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <dt className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">{label}</dt>
      <dd>
        <CogBadge size="md">{children}</CogBadge>
      </dd>
    </div>
  )
}
