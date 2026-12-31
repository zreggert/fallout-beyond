import Link from 'next/link'
import { headingVariants } from '@/components/ui/variant-styles'
import { getNpc } from '@/services/npc-service'
import { NpcForm } from '../../_components/npc-form'

// Editing changes the NPC in every campaign it's in. Its kind stays as it is.
export default async function EditNpcPage(props: PageProps<'/npcs/[npcId]/edit'>) {
  const { npcId } = await props.params
  const npc = await getNpc(npcId)

  return (
    <main className="flex-1 p-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <Link href={`/npcs/${npc.id}`} className="text-sm text-zinc-400 hover:text-green-300">
            ← {npc.statBlock.name}
          </Link>
          <h1 className={`${headingVariants.page} mt-2`}>Edit {npc.statBlock.name}</h1>
        </div>
        <NpcForm npcId={npc.id} initial={npc.statBlock} />
      </div>
    </main>
  )
}
