'use client'

import { useState, type SubmitEvent } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { DialogActions } from '@/components/ui/dialog-actions'
import { CheckboxField, NumberField, SelectField, TextField } from '@/components/ui/form-fields'
import { ARMOR_LOCATIONS, type LocationName } from '@/domain/rules/reference-data'
import { findTemplate } from '@/domain/rules/catalog'
import type { ArmorTemplate } from '@/domain/schema/catalog.schema'
import type { Armor } from '@/domain/schema/sheet.schema'
import { useSheetChange } from '../_hooks/use-sheet-change'

type ArmorDialogProps = {
  characterId: string
  // The piece to edit. Leave it out to add a new one.
  armor?: Armor
  // What this character calls each hit location (Optics on a Mister Handy).
  locationNames: Record<LocationName, string>
  // The group's shared armor, offered by name when adding. Ignored when editing.
  suggestions?: ArmorTemplate[]
  onClose: () => void
}

// True when a NumberField holds a whole number of 0 or more.
function isCount(text: string) {
  const value = Number(text)
  return text !== '' && Number.isInteger(value) && value >= 0
}

// Add or edit one piece of armor. Like the other editors, it's shown only
// while open, so the fields always start from `armor` (or the defaults).
export function ArmorDialog({
  characterId,
  armor,
  locationNames,
  suggestions = [],
  onClose,
}: ArmorDialogProps) {
  const [name, setName] = useState(armor?.name ?? '')
  const [location, setLocation] = useState<Armor['location'] | ''>(armor?.location ?? 'Torso')
  const [physicalText, setPhysicalText] = useState(String(armor?.physicalDR ?? 0))
  const [energyText, setEnergyText] = useState(String(armor?.energyDR ?? 0))
  const [radiationText, setRadiationText] = useState(String(armor?.radiationDR ?? 0))
  const [weightText, setWeightText] = useState(String(armor?.weight ?? 0))
  // Only asked when adding. After that, the Worn checkbox in the table
  // changes it.
  const [equipped, setEquipped] = useState(armor?.equipped ?? true)
  // Only asked when adding: whether the group's suggestions get a copy.
  const [share, setShare] = useState(true)
  const { save, isPending, error } = useSheetChange(characterId)

  const weight = Number(weightText)
  const canSave =
    name.trim() !== '' &&
    location !== '' &&
    isCount(physicalText) &&
    isCount(energyText) &&
    isCount(radiationText) &&
    weightText !== '' &&
    weight >= 0

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave) return

    const entry = {
      id: armor?.id ?? crypto.randomUUID(),
      name: name.trim(),
      location,
      physicalDR: Number(physicalText),
      energyDR: Number(energyText),
      radiationDR: Number(radiationText),
      weight,
      equipped: armor ? armor.equipped : equipped,
    }
    if (armor) save({ type: 'updateEntry', list: 'armor', entry }, onClose)
    else save({ type: 'addEntry', list: 'armor', entry }, onClose, { share })
  }

  // Typing a shared piece's name fills in the rest of it.
  function changeName(value: string) {
    setName(value)
    const match = !armor && findTemplate(suggestions, value, (template) => template.name)
    if (!match) return
    setLocation(match.location)
    setPhysicalText(String(match.physicalDR))
    setEnergyText(String(match.energyDR))
    setRadiationText(String(match.radiationDR))
    setWeightText(String(match.weight))
  }

  function remove() {
    if (!armor || !window.confirm(`Remove ${armor.name}?`)) return
    save({ type: 'removeEntry', list: 'armor', id: armor.id }, onClose)
  }

  return (
    <Dialog open onClose={onClose} title={armor ? 'Edit armor' : 'Add armor'}>
      <form onSubmit={submit} className="space-y-3">
        <TextField
          label="Armor"
          value={name}
          onChange={changeName}
          maxLength={200}
          required
          suggestions={armor ? undefined : suggestions.map((template) => template.name)}
        />
        <div className="grid grid-cols-2 gap-3">
          <SelectField
            label="Location"
            value={location}
            onChange={setLocation}
            options={ARMOR_LOCATIONS}
            labels={locationNames}
          />
          <NumberField
            label="Weight (lbs.)"
            value={weightText}
            onChange={setWeightText}
            step="any"
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <NumberField label="Phys. DR" value={physicalText} onChange={setPhysicalText} />
          <NumberField label="En. DR" value={energyText} onChange={setEnergyText} />
          <NumberField label="Rad. DR" value={radiationText} onChange={setRadiationText} />
        </div>
        {!armor && <CheckboxField label="Wearing it" checked={equipped} onChange={setEquipped} />}
        {!armor && (
          <CheckboxField label="Share with the group" checked={share} onChange={setShare} />
        )}
        <DialogActions
          isPending={isPending}
          canSave={canSave}
          error={error}
          onCancel={onClose}
          onDelete={armor ? remove : undefined}
        />
      </form>
    </Dialog>
  )
}
