'use client'

import { useOptimistic, useState, useTransition } from 'react'
import { CheckboxField, SelectField } from '@/components/ui/form-fields'
import { buttonVariants } from '@/components/ui/variant-styles'
import { NPC_REACTION_NAMES, NPC_REACTIONS, type NpcReaction } from '@/domain/rules/reference-data'
import type { NpcCategory } from '@/repositories/_types/campaign-npc-repository.types'
import {
  removeCampaignNpcAction,
  updateCampaignNpcAction,
} from '../../_actions/campaign-npc-actions'

type Settings = {
  categoryId: string | null
  essential: boolean
  reaction: NpcReaction | null
}

type CampaignNpcControlsProps = {
  campaignId: string
  npcId: string
  name: string
  settings: Settings
  categories: NpcCategory[]
}

// An NPC's settings in this campaign: its reaction to the party, its category, and
// whether it's essential. Each change saves straight away and shows before the save
// finishes; if the save fails, it goes back.
export function CampaignNpcControls({
  campaignId,
  npcId,
  name,
  settings,
  categories,
}: CampaignNpcControlsProps) {
  const [shown, showChange] = useOptimistic(
    settings,
    (current: Settings, change: Partial<Settings>) => ({ ...current, ...change }),
  )
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const categoryNames = Object.fromEntries(categories.map(({ id, name }) => [id, name]))

  function save(change: Partial<Settings>) {
    setError(null)
    startTransition(async () => {
      showChange(change)
      const result = await updateCampaignNpcAction({ campaignId, npcId, ...change })
      if (result.error) setError(result.error)
    })
  }

  function remove() {
    const confirmed = window.confirm(`Take ${name} out of this campaign? It stays in your NPCs.`)
    if (!confirmed) return

    setError(null)
    startTransition(async () => {
      const result = await removeCampaignNpcAction({ campaignId, npcId })
      if (result.error) setError(result.error)
    })
  }

  return (
    <div className="space-y-2">
      <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto_auto]">
        <SelectField
          label="Reaction"
          value={shown.reaction ?? ''}
          options={NPC_REACTIONS}
          labels={NPC_REACTION_NAMES}
          emptyLabel="Not decided"
          onChange={(reaction) => save({ reaction: reaction || null })}
        />
        {categories.length > 0 ? (
          <SelectField
            label="Category"
            value={shown.categoryId ?? ''}
            options={categories.map(({ id }) => id)}
            labels={categoryNames}
            emptyLabel="No category"
            onChange={(categoryId) => save({ categoryId: categoryId || null })}
          />
        ) : (
          <div />
        )}
        <div className="pb-2">
          <CheckboxField
            label="Essential"
            checked={shown.essential}
            onChange={(essential) => save({ essential })}
          />
        </div>
        <button
          type="button"
          onClick={remove}
          disabled={isPending}
          className={buttonVariants.danger}
        >
          Remove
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
