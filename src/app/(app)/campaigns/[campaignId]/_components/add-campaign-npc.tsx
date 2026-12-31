'use client'

import { useState, useTransition, type SubmitEvent } from 'react'
import { SelectField } from '@/components/ui/form-fields'
import { buttonVariants } from '@/components/ui/variant-styles'
import { addCampaignNpcAction } from '../../_actions/campaign-npc-actions'

type AddCampaignNpcProps = {
  campaignId: string
  // The GM's NPCs that aren't in this campaign yet, in name order.
  npcs: { id: string; name: string }[]
}

// Adds one of the GM's NPCs to the campaign. Its category, reaction and whether it's
// essential are set on its row afterwards.
export function AddCampaignNpc({ campaignId, npcs }: AddCampaignNpcProps) {
  const [npcId, setNpcId] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const names = Object.fromEntries(npcs.map(({ id, name }) => [id, name]))

  function add(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (npcId === '') return

    setError(null)
    startTransition(async () => {
      const result = await addCampaignNpcAction({ campaignId, npcId })
      if (result.error) {
        setError(result.error)
        return
      }
      setNpcId('')
    })
  }

  return (
    <form onSubmit={add} className="space-y-2">
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <SelectField
            label="Add one of your NPCs"
            value={npcId}
            options={npcs.map(({ id }) => id)}
            labels={names}
            emptyLabel="Choose an NPC"
            onChange={setNpcId}
          />
        </div>
        <button
          type="submit"
          disabled={isPending || npcId === ''}
          className={buttonVariants.primary}
        >
          {isPending ? 'Adding...' : 'Add'}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
    </form>
  )
}
