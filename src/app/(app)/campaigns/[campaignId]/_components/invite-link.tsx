'use client'

import { useState, useSyncExternalStore, useTransition } from 'react'
import { buttonVariants, fieldVariants } from '@/components/ui/variant-styles'
import { replaceInviteLinkAction } from '../../_actions/campaign-actions'

type InviteLinkProps = {
  campaignId: string
  inviteCode: string
}

// The site's address never changes while the page is open, so there's
// nothing to subscribe to.
function subscribeToNothing() {
  return () => {}
}

// The GM's invite link, with Copy and New link. The server doesn't know which
// address the page was opened on, so the browser fills it in. It's empty for
// the first moment, until the page is running in the browser.
export function InviteLink({ campaignId, inviteCode }: InviteLinkProps) {
  const siteAddress = useSyncExternalStore(
    subscribeToNothing,
    () => window.location.origin,
    () => '',
  )
  const link = siteAddress && `${siteAddress}/campaigns/join/${inviteCode}`

  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setError(null)
    } catch {
      setError("Couldn't copy. Select the link and copy it yourself.")
    }
  }

  function replace() {
    const confirmed = window.confirm(
      'Make a new invite link? The old one stops working. Players already in the campaign stay in it.',
    )
    if (!confirmed) return

    setError(null)
    setCopied(false)
    startTransition(async () => {
      const result = await replaceInviteLinkAction(campaignId)
      setError(result.error)
    })
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-zinc-400">
        Anyone with this link can add a finished character to your campaign.
      </p>
      <div className="flex gap-2">
        <input
          type="text"
          readOnly
          value={link}
          aria-label="Invite link"
          onFocus={(event) => event.target.select()}
          className={fieldVariants.input}
        />
        <button
          type="button"
          onClick={copy}
          disabled={!link || isPending}
          className={buttonVariants.secondary}
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
        <button
          type="button"
          onClick={replace}
          disabled={isPending}
          className={buttonVariants.secondary}
        >
          {isPending ? 'Making...' : 'New link'}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
