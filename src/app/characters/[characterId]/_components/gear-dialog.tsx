'use client'

import { useState, type SubmitEvent } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { DialogActions } from '@/components/ui/dialog-actions'
import { CheckboxField, NumberField, TextField } from '@/components/ui/form-fields'
import { findTemplate } from '@/domain/rules/catalog'
import type { ItemTemplate } from '@/domain/schema/catalog.schema'
import type { Item } from '@/domain/schema/sheet.schema'
import { useSheetChange } from '../_hooks/use-sheet-change'

type GearDialogProps = {
  characterId: string
  // The item to edit. Leave it out to add a new one.
  item?: Item
  // The group's shared gear, offered by name when adding. Ignored when editing.
  suggestions?: ItemTemplate[]
  onClose: () => void
}

// Add or edit one gear item. Like AmmoDialog, it's shown only while open, so
// the fields always start from `item` (or empty).
export function GearDialog({ characterId, item, suggestions = [], onClose }: GearDialogProps) {
  const [name, setName] = useState(item?.name ?? '')
  const [quantityText, setQuantityText] = useState(String(item?.quantity ?? 1))
  const [weightText, setWeightText] = useState(String(item?.weight ?? 0))
  const [notes, setNotes] = useState(item?.notes ?? '')
  // Only asked when adding: whether the group's suggestions get a copy.
  const [share, setShare] = useState(true)
  const { save, isPending, error } = useSheetChange(characterId)

  const quantity = Number(quantityText)
  const weight = Number(weightText)
  const canSave =
    name.trim() !== '' &&
    quantityText !== '' &&
    Number.isInteger(quantity) &&
    quantity >= 0 &&
    weightText !== '' &&
    weight >= 0

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave) return

    const entry = {
      id: item?.id ?? crypto.randomUUID(),
      name: name.trim(),
      quantity,
      weight,
      notes: notes.trim(),
    }
    if (item) save({ type: 'updateEntry', list: 'items', entry }, onClose)
    else save({ type: 'addEntry', list: 'items', entry }, onClose, { share })
  }

  // Typing a shared item's name fills in its weight and notes. The quantity
  // stays the player's.
  function changeName(value: string) {
    setName(value)
    const match = !item && findTemplate(suggestions, value, (template) => template.name)
    if (!match) return
    setWeightText(String(match.weight))
    setNotes(match.notes)
  }

  function remove() {
    if (!item || !window.confirm(`Remove ${item.name}?`)) return
    save({ type: 'removeEntry', list: 'items', id: item.id }, onClose)
  }

  return (
    <Dialog open onClose={onClose} title={item ? 'Edit gear' : 'Add gear'}>
      <form onSubmit={submit} className="space-y-3">
        <TextField
          label="Item"
          value={name}
          onChange={changeName}
          maxLength={200}
          required
          suggestions={item ? undefined : suggestions.map((template) => template.name)}
        />
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Quantity" value={quantityText} onChange={setQuantityText} />
          <NumberField
            label="Weight (lbs. each)"
            value={weightText}
            onChange={setWeightText}
            step="any"
          />
        </div>
        <TextField label="Notes" value={notes} onChange={setNotes} maxLength={200} />
        {!item && (
          <CheckboxField label="Share with the group" checked={share} onChange={setShare} />
        )}
        <DialogActions
          isPending={isPending}
          canSave={canSave}
          error={error}
          onCancel={onClose}
          onDelete={item ? remove : undefined}
        />
      </form>
    </Dialog>
  )
}
