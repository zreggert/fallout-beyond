import Link from 'next/link'
import { npcTypeLine } from '@/components/npc/npc-labels'
import { headingVariants } from '@/components/ui/variant-styles'
import { listBestiary } from '@/services/bestiary-service'
import { BestiaryBrowser } from './_components/bestiary-browser'
import type { BestiarySummary } from './_utils/bestiary-search'

// Every NPC any GM has shared. A GM copies one into their own NPCs to use it.
export default async function BestiaryPage() {
  const entries = await listBestiary()
  const summaries: BestiarySummary[] = entries.map(
    ({ id, statBlock, sharerName, mine, copyCount }) => ({
      id,
      name: statBlock.name,
      kind: statBlock.kind,
      typeLine: npcTypeLine(statBlock),
      keywords: statBlock.keywords,
      sharerName,
      mine,
      copyCount,
    }),
  )

  return (
    <main className="flex-1 p-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <Link href="/npcs" className="text-sm text-zinc-400 hover:text-green-300">
            ← NPCs
          </Link>
          <h1 className={`${headingVariants.page} mt-2`}>Bestiary</h1>
          <p className="mt-1 text-sm text-zinc-400">
            NPCs shared by every GM. Copy one into your NPCs to change it or add it to a campaign.
          </p>
        </div>

        {summaries.length === 0 ? (
          <div className="rounded-lg border border-green-900 bg-zinc-900 p-8 text-center">
            <p className="text-zinc-400">
              Nothing shared yet. Share an NPC from its page and it shows up here.
            </p>
          </div>
        ) : (
          <BestiaryBrowser entries={summaries} />
        )}
      </div>
    </main>
  )
}
