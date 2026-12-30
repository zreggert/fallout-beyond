'use client'

import { buttonVariants } from '@/components/ui/variant-styles'
import {
  suggestCharacterStats,
  suggestCreatureStats,
  withSuggestedStats,
} from '@/domain/rules/npc-stats'
import type { Creature, Npc, NpcCharacter } from '@/domain/schema/npc.schema'
import { FormSection } from './form-section'
import { IntInput, OptionalIntInput } from './int-input'

type DerivedFieldsProps = {
  npc: Npc
  onChange: (npc: Npc) => void
}

// "Rules: 20" under a box whose number differs from what the rules work out,
// so the GM can see it at a glance. A stat block copied from the book often
// differs on purpose.
function hint(value: number | null, suggested: number | null): string | undefined {
  if (value === suggested) return undefined
  return `Rules: ${suggested ?? '–'}`
}

// HP, Initiative, Defense, and for characters carry weight, melee bonus and Luck
// points. Typed in as printed, or filled in by the rules with the button.
export function DerivedFields({ npc, onChange }: DerivedFieldsProps) {
  return (
    <FormSection title="Derived stats">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onChange(withSuggestedStats(npc))}
          className={buttonVariants.secondary}
        >
          Use the rules
        </button>
        <p className="text-xs text-zinc-400">
          Works out these numbers and each attack&apos;s TN from the stats above.
        </p>
      </div>

      {npc.kind === 'creature' ? (
        <CreatureDerived npc={npc} onChange={onChange} />
      ) : (
        <CharacterDerived npc={npc} onChange={onChange} />
      )}
    </FormSection>
  )
}

function CreatureDerived({ npc, onChange }: { npc: Creature; onChange: (npc: Npc) => void }) {
  const rules = suggestCreatureStats(npc)

  return (
    <div className="grid grid-cols-3 gap-4">
      <IntInput
        label="HP"
        value={npc.hp}
        hint={hint(npc.hp, rules.hp)}
        onChange={(hp) => onChange({ ...npc, hp })}
      />
      <IntInput
        label="Initiative"
        value={npc.initiative}
        hint={hint(npc.initiative, rules.initiative)}
        onChange={(initiative) => onChange({ ...npc, initiative })}
      />
      <IntInput
        label="Defense"
        value={npc.defense}
        hint={hint(npc.defense, rules.defense)}
        onChange={(defense) => onChange({ ...npc, defense })}
      />
    </div>
  )
}

function CharacterDerived({ npc, onChange }: { npc: NpcCharacter; onChange: (npc: Npc) => void }) {
  const rules = suggestCharacterStats(npc)

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      <IntInput
        label="HP"
        value={npc.hp}
        hint={hint(npc.hp, rules.hp)}
        onChange={(hp) => onChange({ ...npc, hp })}
      />
      <IntInput
        label="Initiative"
        value={npc.initiative}
        hint={hint(npc.initiative, rules.initiative)}
        onChange={(initiative) => onChange({ ...npc, initiative })}
      />
      <IntInput
        label="Defense"
        value={npc.defense}
        hint={hint(npc.defense, rules.defense)}
        onChange={(defense) => onChange({ ...npc, defense })}
      />
      <IntInput
        label="Carry weight (lbs)"
        value={npc.carryWeight}
        hint={hint(npc.carryWeight, rules.carryWeight)}
        onChange={(carryWeight) => onChange({ ...npc, carryWeight })}
      />
      <IntInput
        label="Melee bonus (CD)"
        value={npc.meleeBonus}
        hint={hint(npc.meleeBonus, rules.meleeBonus)}
        onChange={(meleeBonus) => onChange({ ...npc, meleeBonus })}
      />
      <OptionalIntInput
        label="Luck points"
        value={npc.luckPoints}
        hint={hint(npc.luckPoints, rules.luckPoints)}
        onChange={(luckPoints) => onChange({ ...npc, luckPoints })}
      />
    </div>
  )
}
