'use client'

import { useState, type SubmitEvent } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { DialogActions } from '@/components/ui/dialog-actions'
import { CheckboxField, NumberField, TextField } from '@/components/ui/form-fields'
import type { Ammo } from '@/domain/schema/sheet.schema'
import { useSheetChange } from '../_hooks/use-sheet-change'

type AmmoDialogProps = {
  characterId: string
  // The entry to edit. Leave it out to add new ammo.
  ammo?: Ammo
  onClose: () => void
}

// Add or edit one ammo entry. The table shows this only while it's open, so every
// time it opens, the fields start from `ammo` (or empty).
export function AmmoDialog({ characterId, ammo, onClose }: AmmoDialogProps) {
  const [caliber, setCaliber] = useState(ammo?.caliber ?? '')
  const [quantityText, setQuantityText] = useState(String(ammo?.quantity ?? 0))
  // Only asked when adding: whether the group's suggestions get a copy.
  const [share, setShare] = useState(true)
  const { save, isPending, error } = useSheetChange(characterId)

  const quantity = Number(quantityText)
  const canSave =
    caliber.trim() !== '' && quantityText !== '' && Number.isInteger(quantity) && quantity >= 0

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave) return
    const entry = { id: ammo?.id ?? crypto.randomUUID(), caliber: caliber.trim(), quantity }
    if (ammo) save({ type: 'updateEntry', list: 'ammo', entry }, onClose)
    else save({ type: 'addEntry', list: 'ammo', entry }, onClose, { share })
  }

  function remove() {
    if (!ammo || !window.confirm(`Remove ${ammo.caliber} ammo?`)) return
    save({ type: 'removeEntry', list: 'ammo', id: ammo.id }, onClose)
  }

  return (
    <Dialog open onClose={onClose} title={ammo ? 'Edit ammo' : 'Add ammo'}>
      <form onSubmit={submit} className="space-y-3">
        <TextField label="Caliber" value={caliber} onChange={setCaliber} maxLength={200} required />
        <NumberField label="Quantity" value={quantityText} onChange={setQuantityText} />
        {!ammo && (
          <CheckboxField label="Share with the group" checked={share} onChange={setShare} />
        )}
        <DialogActions
          isPending={isPending}
          canSave={canSave}
          error={error}
          onCancel={onClose}
          onDelete={ammo ? remove : undefined}
        />
      </form>
    </Dialog>
  )
}
