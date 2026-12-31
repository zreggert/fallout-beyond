'use client'

import { npcBudgets } from '@/domain/rules/npc-stats'
import type { Creature } from '@/domain/schema/npc.schema'
import { FormSection } from './form-section'
import { IntInput, OptionalIntInput } from './int-input'
import { NpcBudgets } from './npc-budgets'

type CreatureFieldsProps = {
  creature: Creature
  onChange: (creature: Creature) => void
}

// Body, Mind and the three creature skills. Melee and Guns are always tag
// skills; leave Guns empty for a creature that can't shoot.
export function CreatureFields({ creature, onChange }: CreatureFieldsProps) {
  const { skills } = creature

  return (
    <FormSection title="Attributes and skills">
      <NpcBudgets budgets={npcBudgets(creature)} />
      <div className="flex flex-wrap gap-4">
        <IntInput
          compact
          label="Body"
          value={creature.body}
          onChange={(body) => onChange({ ...creature, body })}
        />
        <IntInput
          compact
          label="Mind"
          value={creature.mind}
          onChange={(mind) => onChange({ ...creature, mind })}
        />
        <IntInput
          compact
          label="Melee"
          value={skills.melee}
          onChange={(melee) => onChange({ ...creature, skills: { ...skills, melee } })}
        />
        <OptionalIntInput
          compact
          label="Guns"
          value={skills.guns}
          onChange={(guns) => onChange({ ...creature, skills: { ...skills, guns } })}
        />
        <IntInput
          compact
          label="Other"
          value={skills.other}
          onChange={(other) => onChange({ ...creature, skills: { ...skills, other } })}
        />
      </div>
    </FormSection>
  )
}
