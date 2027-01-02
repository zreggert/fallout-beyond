import { SelectField, TextAreaField } from '@/components/ui/form-fields'
import { findTemplate } from '@/domain/rules/catalog'
import { availablePerks, requirementsText, type PerkTaker } from '@/domain/rules/perks'
import { TEXT_LIMITS } from '@/domain/rules/reference-data'
import type { PerkTemplate } from '@/domain/schema/catalog.schema'

export type PerkText = { name: string; notes: string }

type PerkFieldsProps = {
  label?: string
  value: PerkText
  onChange: (value: PerkText) => void
  perkList: PerkTemplate[]
  // Who is choosing. Only the perks they qualify for are offered.
  taker: PerkTaker
}

// Choosing a perk from the list, and the player's own description of it.
export function PerkFields({ label = 'Perk', value, onChange, perkList, taker }: PerkFieldsProps) {
  const options = availablePerks(perkList, taker).map((perk) => perk.name)
  const chosen = findTemplate(perkList, value.name, (perk) => perk.name)
  // Perks typed before the list existed may have different capitals, so use the
  // list's spelling when there's a match.
  const selected = chosen?.name ?? value.name
  const requirements = chosen ? requirementsText(chosen, taker) : ''

  // A perk can stop being available after it's chosen, say by going back and
  // lowering an attribute. It stays visible so the player can see what to change.
  const unavailable = selected !== '' && !options.includes(selected)
  if (unavailable) options.unshift(selected)

  return (
    <div className="space-y-3">
      {perkList.length === 0 && (
        <p className="text-sm text-amber-300">The perk list is empty. Ask the admin to load it.</p>
      )}
      <SelectField
        label={label}
        value={selected}
        onChange={(name) => onChange({ ...value, name })}
        options={options}
        emptyLabel="Choose a perk"
        labels={unavailable ? { [selected]: `${selected} (not available)` } : undefined}
      />
      {requirements !== '' && <p className="text-xs text-zinc-400">Requires: {requirements}</p>}
      <TextAreaField
        label="What it does"
        value={value.notes}
        onChange={(notes) => onChange({ ...value, notes })}
        maxLength={TEXT_LIMITS.perkNotes}
        rows={4}
      />
    </div>
  )
}
