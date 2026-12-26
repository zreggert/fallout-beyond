'use client'

import { useState, type SubmitEvent } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { DialogActions } from '@/components/ui/dialog-actions'
import { CheckboxField, NumberField, SelectField, TextField } from '@/components/ui/form-fields'
import {
  DAMAGE_TYPES,
  RANGES,
  SKILL_NAMES,
  type DamageType,
  type Range,
  type SkillName,
} from '@/domain/rules/reference-data'
import type { Weapon } from '@/domain/schema/sheet.schema'
import { useSheetChange } from '../_hooks/use-sheet-change'

type WeaponDialogProps = {
  characterId: string
  // The weapon to edit. Leave it out to add a new one.
  weapon?: Weapon
  onClose: () => void
}

// True when a NumberField holds a whole number of 0 or more.
function isCount(text: string) {
  const value = Number(text)
  return text !== '' && Number.isInteger(value) && value >= 0
}

// Add or edit one weapon. Like the other editors, it's shown only while open,
// so the fields always start from `weapon` (or the defaults).
export function WeaponDialog({ characterId, weapon, onClose }: WeaponDialogProps) {
  const [name, setName] = useState(weapon?.name ?? '')
  // '' means no skill or no range: the select's "None" option.
  const [skill, setSkill] = useState<SkillName | ''>(weapon?.skill ?? '')
  const [range, setRange] = useState<Range | ''>(weapon?.range ?? '')
  const [damageText, setDamageText] = useState(String(weapon?.damage ?? 0))
  const [damageType, setDamageType] = useState<DamageType | ''>(weapon?.damageType ?? 'Physical')
  const [fireRateText, setFireRateText] = useState(String(weapon?.fireRate ?? 0))
  const [effects, setEffects] = useState(weapon?.effects ?? '')
  const [qualities, setQualities] = useState(weapon?.qualities ?? '')
  const [ammo, setAmmo] = useState(weapon?.ammo ?? '')
  const [weightText, setWeightText] = useState(String(weapon?.weight ?? 0))
  // Only asked when adding: whether the group's suggestions get a copy.
  const [share, setShare] = useState(true)
  const { save, isPending, error } = useSheetChange(characterId)

  const weight = Number(weightText)
  const canSave =
    name.trim() !== '' &&
    damageType !== '' &&
    isCount(damageText) &&
    isCount(fireRateText) &&
    weightText !== '' &&
    weight >= 0

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave) return

    const entry = {
      id: weapon?.id ?? crypto.randomUUID(),
      name: name.trim(),
      skill: skill || null,
      damage: Number(damageText),
      damageType,
      effects: effects.trim(),
      fireRate: Number(fireRateText),
      range: range || null,
      qualities: qualities.trim(),
      ammo: ammo.trim(),
      weight,
    }
    if (weapon) save({ type: 'updateEntry', list: 'weapons', entry }, onClose)
    else save({ type: 'addEntry', list: 'weapons', entry }, onClose, { share })
  }

  function remove() {
    if (!weapon || !window.confirm(`Remove ${weapon.name}?`)) return
    save({ type: 'removeEntry', list: 'weapons', id: weapon.id }, onClose)
  }

  return (
    <Dialog open onClose={onClose} title={weapon ? 'Edit weapon' : 'Add weapon'}>
      <form onSubmit={submit} className="space-y-3">
        <TextField label="Weapon" value={name} onChange={setName} maxLength={200} required />
        <div className="grid grid-cols-2 gap-3">
          <SelectField
            label="Skill"
            value={skill}
            onChange={setSkill}
            options={SKILL_NAMES}
            emptyLabel="None"
          />
          <SelectField
            label="Range"
            value={range}
            onChange={setRange}
            options={RANGES}
            emptyLabel="None"
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <NumberField label="Damage (CD)" value={damageText} onChange={setDamageText} />
          <SelectField
            label="Type"
            value={damageType}
            onChange={setDamageType}
            options={DAMAGE_TYPES}
          />
          <NumberField label="Fire rate" value={fireRateText} onChange={setFireRateText} />
        </div>
        <TextField label="Effects" value={effects} onChange={setEffects} maxLength={200} />
        <TextField label="Qualities" value={qualities} onChange={setQualities} maxLength={200} />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Ammo" value={ammo} onChange={setAmmo} maxLength={200} />
          <NumberField
            label="Weight (lbs.)"
            value={weightText}
            onChange={setWeightText}
            step="any"
          />
        </div>
        {!weapon && (
          <CheckboxField label="Share with the group" checked={share} onChange={setShare} />
        )}
        <DialogActions
          isPending={isPending}
          canSave={canSave}
          error={error}
          onCancel={onClose}
          onDelete={weapon ? remove : undefined}
        />
      </form>
    </Dialog>
  )
}
