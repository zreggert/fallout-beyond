'use client'

import { useState, useTransition } from 'react'
import { buttonVariants } from '@/components/ui/variant-styles'
import { leaveCampaignAction, removeFromCampaignAction } from '../../_actions/campaign-actions'

type RosterActionProps = {
  // leave: a player takes their own character out. remove: the GM takes one out.
  kind: 'leave' | 'remove'
  campaignId: string
  characterId: string
  characterName: string
}

const LABELS = {
  leave: { idle: 'Leave', pending: 'Leaving...' },
  remove: { idle: 'Remove', pending: 'Removing...' },
} as const

// Takes a character out of the campaign, after asking. The character itself
// isn't changed, and can join again with an invite link.
export function RosterAction({ kind, campaignId, characterId, characterName }: RosterActionProps) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function takeOut() {
    const question =
      kind === 'leave'
        ? `Take ${characterName} out of this campaign?`
        : `Remove ${characterName} from your campaign? Their player can join again with an invite link.`
    if (!window.confirm(question)) return

    setError(null)
    startTransition(async () => {
      const input = { campaignId, characterId }
      // Leave redirects to the Campaigns page on success, so only errors come back.
      const result =
        kind === 'leave' ? await leaveCampaignAction(input) : await removeFromCampaignAction(input)
      setError(result.error)
    })
  }

  return (
    <div className="flex items-center gap-2">
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={takeOut}
        disabled={isPending}
        className={buttonVariants.compact}
      >
        {isPending ? LABELS[kind].pending : LABELS[kind].idle}
      </button>
    </div>
  )
}
