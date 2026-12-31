import Link from 'next/link'
import { npcTypeLine } from '@/components/npc/npc-labels'
import { StatBlock } from '@/components/npc/stat-block'
import type { CampaignNpc, NpcCategory } from '@/repositories/_types/campaign-npc-repository.types'
import { CampaignNpcControls } from './campaign-npc-controls'

type CampaignNpcCardProps = {
  campaignId: string
  campaignNpc: CampaignNpc
  categories: NpcCategory[]
}

// One NPC in the campaign: its name (linking to it in the library), its
// settings here, and its stat block, folded away until the GM opens it.
export function CampaignNpcCard({ campaignId, campaignNpc, categories }: CampaignNpcCardProps) {
  const { npc, categoryId, essential, reaction } = campaignNpc
  const { statBlock } = npc

  return (
    <li className="space-y-3 rounded-lg border border-green-900 bg-zinc-900 p-4">
      <div>
        <div className="flex items-center gap-2">
          <Link
            href={`/npcs/${npc.id}`}
            className="font-semibold text-green-300 underline-offset-2 hover:underline"
          >
            {statBlock.name}
          </Link>
          {essential && (
            <span className="rounded border border-amber-700 px-1.5 text-xs text-amber-300">
              Essential
            </span>
          )}
        </div>
        <p className="text-sm text-zinc-400">{npcTypeLine(statBlock)}</p>
      </div>

      <CampaignNpcControls
        campaignId={campaignId}
        npcId={npc.id}
        name={statBlock.name}
        settings={{ categoryId, essential, reaction }}
        categories={categories}
      />

      <details>
        <summary className="cursor-pointer text-sm text-green-400 hover:text-green-300">
          Stat block
        </summary>
        <div className="mt-3">
          <StatBlock npc={statBlock} />
        </div>
      </details>
    </li>
  )
}
