'use client'

import { useState, useTransition } from 'react'
import { buttonVariants } from '@/components/ui/variant-styles'
import { deleteCampaignAction } from '../../_actions/campaign-actions'

type DeleteCampaignButtonProps = {
  campaignId: string
  name: string
}

// The GM deletes the campaign, after a warning. Characters in it are kept;
// they just aren't in a campaign any more.
export function DeleteCampaignButton({ campaignId, name }: DeleteCampaignButtonProps) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function remove() {
    const confirmed = window.confirm(
      `Delete ${name}? Everyone's characters are kept, but they leave the campaign ` +
        "and the invite link stops working. This can't be undone.",
    )
    if (!confirmed) return

    setError(null)
    startTransition(async () => {
      // On success the action redirects to the Campaigns page, so only errors come back.
      const result = await deleteCampaignAction(campaignId)
      setError(result.error)
    })
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={remove} disabled={isPending} className={buttonVariants.danger}>
        {isPending ? 'Deleting...' : 'Delete campaign'}
      </button>
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
