'use client'

import { SelectField, TextAreaField, TextField } from '@/components/ui/form-fields'
import {
  CHARACTER_TIERS,
  CREATURE_TIERS,
  NPC_KIND_NAMES,
  NPC_KINDS,
  NPC_TIER_NAMES,
  type NpcKind,
} from '@/domain/rules/reference-data'
import type { Npc } from '@/domain/schema/npc.schema'
import { FormSection } from './form-section'
import { IntInput } from './int-input'
import { KeywordField } from './keyword-field'

type NpcBasicsFieldsProps = {
  npc: Npc
  onChange: (npc: Npc) => void
  // Only on the New NPC form. Changing kind starts the kind's own stats again.
  onKindChange?: (kind: NpcKind) => void
}

// Name, kind, type, level, XP, keywords and description.
export function NpcBasicsFields({ npc, onChange, onKindChange }: NpcBasicsFieldsProps) {
  return (
    <FormSection title="Basics">
      <TextField
        label="Name"
        value={npc.name}
        onChange={(name) => onChange({ ...npc, name })}
        maxLength={100}
        required
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {onKindChange && (
          <SelectField
            label="Kind"
            value={npc.kind}
            options={NPC_KINDS}
            labels={NPC_KIND_NAMES}
            onChange={(kind) => {
              if (kind) onKindChange(kind)
            }}
          />
        )}
        {npc.kind === 'creature' ? (
          <SelectField
            label="Type"
            value={npc.tier}
            options={CREATURE_TIERS}
            labels={NPC_TIER_NAMES}
            onChange={(tier) => {
              if (tier) onChange({ ...npc, tier })
            }}
          />
        ) : (
          <SelectField
            label="Type"
            value={npc.tier}
            options={CHARACTER_TIERS}
            labels={NPC_TIER_NAMES}
            onChange={(tier) => {
              if (tier) onChange({ ...npc, tier })
            }}
          />
        )}
        <IntInput
          label="Level"
          value={npc.level}
          onChange={(level) => onChange({ ...npc, level })}
        />
        <IntInput label="XP" value={npc.xp} onChange={(xp) => onChange({ ...npc, xp })} />
      </div>

      <KeywordField
        keywords={npc.keywords}
        onChange={(keywords) => onChange({ ...npc, keywords })}
      />

      <TextAreaField
        label="Description"
        value={npc.description}
        onChange={(description) => onChange({ ...npc, description })}
        maxLength={5000}
      />
    </FormSection>
  )
}
