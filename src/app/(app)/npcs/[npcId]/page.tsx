import Link from 'next/link'
import { StatBlock } from '@/components/npc/stat-block'
import { headingVariants } from '@/components/ui/variant-styles'
import { npcWarnings } from '@/domain/rules/npc-stats'
import { findMySharedCopy } from '@/services/bestiary-service'
import { getNpc } from '@/services/npc-service'
import { NpcWarnings } from '../_components/npc-warnings'
import { DeleteNpcButton } from './_components/delete-npc-button'
import { ShareNpcButton } from './_components/share-npc-button'

// One NPC from the GM's library. Other GMs' NPCs show the 404 page.
export default async function NpcPage(props: PageProps<'/npcs/[npcId]'>) {
  const { npcId } = await props.params
  const npc = await getNpc(npcId)
  const { statBlock } = npc
  const sharedCopy = await findMySharedCopy(statBlock)

  return (
    <main className="flex-1 p-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <Link href="/npcs" className="text-sm text-zinc-400 hover:text-green-300">
            ← NPCs
          </Link>
          <div className="mt-2 flex items-center justify-between gap-4">
            <h1 className={headingVariants.page}>{statBlock.name}</h1>
            <Link
              href={`/npcs/${npc.id}/edit`}
              className="rounded border border-green-700 px-4 py-2 text-sm text-green-300 hover:bg-green-950"
            >
              Edit
            </Link>
          </div>
        </div>

        <NpcWarnings warnings={npcWarnings(statBlock)} />
        <StatBlock npc={statBlock} />
        <ShareNpcButton npcId={npc.id} sharedEntryId={sharedCopy?.id ?? null} />
        <DeleteNpcButton npcId={npc.id} name={statBlock.name} />
      </div>
    </main>
  )
}
