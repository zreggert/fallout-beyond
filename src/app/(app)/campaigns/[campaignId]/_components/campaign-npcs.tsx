import Link from 'next/link'
import { headingVariants } from '@/components/ui/variant-styles'
import { getCampaignNpcs } from '@/services/campaign-npc-service'
import { listMyNpcs } from '@/services/npc-service'
import { groupCampaignNpcs } from '../_utils/group-campaign-npcs'
import { AddCampaignNpc } from './add-campaign-npc'
import { CampaignNpcCard } from './campaign-npc-card'
import { NpcCategories } from './npc-categories'

// The GM's NPCs for this campaign, under their categories. Only the GM sees
// this; the page doesn't show it to players, and the service and database
// refuse them too.
export async function CampaignNpcs({ campaignId }: { campaignId: string }) {
  const [{ categories, npcs }, library] = await Promise.all([
    getCampaignNpcs(campaignId),
    listMyNpcs(),
  ])

  const inCampaign = new Set(npcs.map(({ npc }) => npc.id))
  const addable = library
    .filter((npc) => !inCampaign.has(npc.id))
    .map(({ id, statBlock }) => ({ id, name: statBlock.name }))
  const groups = groupCampaignNpcs(npcs, categories)

  return (
    <div className="space-y-4">
      <AddOrExplain campaignId={campaignId} addable={addable} libraryEmpty={library.length === 0} />
      <NpcCategories campaignId={campaignId} categories={categories} />

      {npcs.length === 0 && <p className="text-sm text-zinc-400">No NPCs in this campaign yet.</p>}

      {groups.map((group) => (
        <div key={group.id ?? 'none'} className="space-y-3">
          {/* With no categories at all, a "No category" heading would only be clutter. */}
          {categories.length > 0 && (
            <h3 className={`${headingVariants.section} text-zinc-400`}>{group.name}</h3>
          )}
          <ul className="space-y-3">
            {group.npcs.map((campaignNpc) => (
              <CampaignNpcCard
                key={campaignNpc.npc.id}
                campaignId={campaignId}
                campaignNpc={campaignNpc}
                categories={categories}
              />
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

type AddOrExplainProps = {
  campaignId: string
  addable: { id: string; name: string }[]
  libraryEmpty: boolean
}

// The Add box, or why there's nothing to add.
function AddOrExplain({ campaignId, addable, libraryEmpty }: AddOrExplainProps) {
  if (libraryEmpty) {
    return (
      <p className="text-sm text-zinc-400">
        You have no NPCs yet.{' '}
        <Link href="/npcs/new" className="text-green-400 underline hover:text-green-300">
          Create one
        </Link>{' '}
        or copy one from the{' '}
        <Link href="/npcs/bestiary" className="text-green-400 underline hover:text-green-300">
          bestiary
        </Link>
        , then add it here.
      </p>
    )
  }

  if (addable.length === 0) {
    return <p className="text-sm text-zinc-400">All your NPCs are in this campaign.</p>
  }

  return <AddCampaignNpc campaignId={campaignId} npcs={addable} />
}
