'use client'

import { useState, useTransition, type SubmitEvent } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { DialogActions } from '@/components/ui/dialog-actions'
import { TextAreaField } from '@/components/ui/form-fields'
import { buttonVariants } from '@/components/ui/variant-styles'
import { updateSynopsisAction } from '../../_actions/campaign-actions'

type EditSynopsisProps = {
  campaignId: string
  synopsis: string
}

// The GM's Edit button for the synopsis, and its dialog.
export function EditSynopsis({ campaignId, synopsis }: EditSynopsisProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={buttonVariants.compact}>
        {synopsis ? 'Edit' : 'Write one'}
      </button>
      {/* Only rendered while open, so the text starts from the saved synopsis each time. */}
      {open && (
        <SynopsisDialog
          campaignId={campaignId}
          synopsis={synopsis}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}

type SynopsisDialogProps = EditSynopsisProps & { onClose: () => void }

function SynopsisDialog({ campaignId, synopsis, onClose }: SynopsisDialogProps) {
  const [text, setText] = useState(synopsis)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // Clearing it is allowed: that takes the synopsis away.
  const canSave = text.trim() !== synopsis

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave) return

    setError(null)
    startTransition(async () => {
      const result = await updateSynopsisAction({ id: campaignId, synopsis: text })
      if (result.error) setError(result.error)
      else onClose()
    })
  }

  return (
    <Dialog open onClose={onClose} title="Synopsis">
      <form onSubmit={submit} className="space-y-3">
        <TextAreaField
          label="What's the campaign about? Your players see this."
          value={text}
          onChange={setText}
          maxLength={5000}
          rows={10}
        />
        <DialogActions isPending={isPending} canSave={canSave} error={error} onCancel={onClose} />
      </form>
    </Dialog>
  )
}
