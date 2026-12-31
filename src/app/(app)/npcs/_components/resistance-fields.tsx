'use client'

import { CheckboxField, TextField } from '@/components/ui/form-fields'
import { buttonVariants } from '@/components/ui/variant-styles'
import { DAMAGE_TYPES, type DamageType } from '@/domain/rules/reference-data'
import type { DamageResistance, Npc } from '@/domain/schema/npc.schema'
import { FormSection } from './form-section'
import { IntInput } from './int-input'

const MAX_LOCATIONS = 10

type ResistanceFieldsProps = {
  resistances: Npc['resistances']
  onChange: (resistances: Npc['resistances']) => void
}

// Damage resistance for each damage type: Immune, or one or more values with
// where they apply. Most NPCs have one value for All; armored ones list
// locations, like 3 (Arms) and 5 (Torso).
export function ResistanceFields({ resistances, onChange }: ResistanceFieldsProps) {
  function set(type: DamageType, resistance: DamageResistance) {
    onChange({ ...resistances, [type]: resistance })
  }

  return (
    <FormSection title="Damage resistance">
      <div className="grid gap-4 sm:grid-cols-2">
        {DAMAGE_TYPES.map((type) => (
          <ResistanceRows
            key={type}
            type={type}
            resistance={resistances[type]}
            onChange={(resistance) => set(type, resistance)}
          />
        ))}
      </div>
    </FormSection>
  )
}

function ResistanceRows({
  type,
  resistance,
  onChange,
}: {
  type: DamageType
  resistance: DamageResistance
  onChange: (resistance: DamageResistance) => void
}) {
  const immune = resistance === 'immune'

  return (
    <div className="space-y-2 rounded border border-zinc-800 p-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-green-300">{type}</p>
        <CheckboxField
          label="Immune"
          checked={immune}
          onChange={(checked) => onChange(checked ? 'immune' : [{ value: 0, where: 'All' }])}
        />
      </div>

      {!immune && (
        <>
          {resistance.map((entry, index) => (
            // Locations have no id, and only this list changes them.
            <div key={index} className="flex items-end gap-2">
              <IntInput
                compact
                label="DR"
                value={entry.value}
                onChange={(value) =>
                  onChange(
                    resistance.map((other, i) => (i === index ? { ...other, value } : other)),
                  )
                }
              />
              <div className="flex-1">
                <TextField
                  label="Where"
                  value={entry.where}
                  maxLength={100}
                  required
                  onChange={(where) =>
                    onChange(
                      resistance.map((other, i) => (i === index ? { ...other, where } : other)),
                    )
                  }
                />
              </div>
              {resistance.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChange(resistance.filter((_, i) => i !== index))}
                  aria-label={`Remove ${type} DR for ${entry.where || 'this location'}`}
                  className={buttonVariants.compact}
                >
                  ×
                </button>
              )}
            </div>
          ))}
          {resistance.length < MAX_LOCATIONS && (
            <button
              type="button"
              onClick={() => onChange([...resistance, { value: 0, where: '' }])}
              className="text-xs text-green-400 hover:text-green-300"
            >
              + Add a location
            </button>
          )}
        </>
      )}
    </div>
  )
}
