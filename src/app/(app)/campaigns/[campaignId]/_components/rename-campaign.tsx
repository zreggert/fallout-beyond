'use client'

import { useState, useTransition, type SubmitEvent } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { DialogActions } from '@/components/ui/dialog-actions'
import { TextField } from '@/components/ui/form-fields'
import { buttonVariants } from '@/components/ui/variant-styles'
import { renameCampaignAction } from '../../_actions/campaign-actions'

type RenameCampaignProps = {
  campaignId: string
  name: string
}

// The GM's Rename button and its dialog.
export function RenameCampaign({ campaignId, name }: RenameCampaignProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={buttonVariants.compact}>
        Rename
      </button>
      {/* Only rendered while open, so the field starts from the current name each time. */}
      {open && <RenameDialog campaignId={campaignId} name={name} onClose={() => setOpen(false)} />}
    </>
  )
}

type RenameDialogProps = RenameCampaignProps & { onClose: () => void }

function RenameDialog({ campaignId, name, onClose }: RenameDialogProps) {
  const [newName, setNewName] = useState(name)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const canSave = newName.trim() !== '' && newName.trim() !== name

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave) return

    setError(null)
    startTransition(async () => {
      const result = await renameCampaignAction({ id: campaignId, name: newName })
      if (result.error) setError(result.error)
      else onClose()
    })
  }

  return (
    <Dialog open onClose={onClose} title="Rename campaign">
      <form onSubmit={submit} className="space-y-3">
        <TextField label="Name" value={newName} onChange={setNewName} maxLength={100} required />
        <DialogActions isPending={isPending} canSave={canSave} error={error} onCancel={onClose} />
      </form>
    </Dialog>
  )
}
