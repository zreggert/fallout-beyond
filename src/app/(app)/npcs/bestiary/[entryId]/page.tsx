import Link from 'next/link'
import { StatBlock } from '@/components/npc/stat-block'
import { headingVariants } from '@/components/ui/variant-styles'
import { getBestiaryEntry } from '@/services/bestiary-service'
import { creditText } from '../_utils/bestiary-search'
import { CopyEntryButton } from './_components/copy-entry-button'
import { RemoveEntryButton } from './_components/remove-entry-button'

// One shared NPC. Any GM can copy it; only the GM who shared it can remove it.
export default async function BestiaryEntryPage(props: PageProps<'/npcs/bestiary/[entryId]'>) {
  const { entryId } = await props.params
  const entry = await getBestiaryEntry(entryId)
  const { statBlock } = entry

  return (
    <main className="flex-1 p-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <Link href="/npcs/bestiary" className="text-sm text-zinc-400 hover:text-green-300">
            ← Bestiary
          </Link>
          <div className="mt-2 flex items-center justify-between gap-4">
            <h1 className={headingVariants.page}>{statBlock.name}</h1>
            <CopyEntryButton entryId={entry.id} />
          </div>
          <p className="mt-1 text-sm text-zinc-500">
            {creditText(entry.sharerName, entry.mine, entry.copyCount)}
          </p>
        </div>

        <StatBlock npc={statBlock} />
        {entry.mine && <RemoveEntryButton entryId={entry.id} name={statBlock.name} />}
      </div>
    </main>
  )
}
