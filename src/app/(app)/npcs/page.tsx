import Link from 'next/link'
import { headingVariants } from '@/components/ui/variant-styles'
import { listMyNpcs } from '@/services/npc-service'
import { NpcList } from './_components/npc-list'

// The GM's NPC library, characters and creatures apart. Only the GM who made
// an NPC sees it.
export default async function NpcsPage() {
  const npcs = await listMyNpcs()
  const characters = npcs.filter((npc) => npc.statBlock.kind === 'character')
  const creatures = npcs.filter((npc) => npc.statBlock.kind === 'creature')

  return (
    <main className="flex-1 p-6">
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="flex items-center justify-between">
          <h1 className={headingVariants.page}>My NPCs</h1>
          <div className="flex items-center gap-3">
            <Link
              href="/npcs/bestiary"
              className="rounded border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:border-zinc-500"
            >
              Bestiary
            </Link>
            <Link
              href="/npcs/new"
              className="rounded border border-green-700 px-4 py-2 text-sm text-green-300 hover:bg-green-950"
            >
              New NPC
            </Link>
          </div>
        </div>

        {npcs.length === 0 ? (
          <div className="rounded-lg border border-green-900 bg-zinc-900 p-8 text-center">
            <p className="mb-4 text-zinc-400">
              No NPCs yet. Keep the characters and creatures you run here, to add to your campaigns.
            </p>
            <Link href="/npcs/new" className="text-green-400 underline hover:text-green-300">
              Create your first NPC
            </Link>
            <p className="mt-2 text-sm text-zinc-500">
              Or copy one other GMs have shared from the{' '}
              <Link href="/npcs/bestiary" className="text-green-400 underline hover:text-green-300">
                bestiary
              </Link>
              .
            </p>
          </div>
        ) : (
          <>
            {characters.length > 0 && (
              <section>
                <h2 className={headingVariants.section}>Characters</h2>
                <NpcList npcs={characters} />
              </section>
            )}
            {creatures.length > 0 && (
              <section>
                <h2 className={headingVariants.section}>Creatures</h2>
                <NpcList npcs={creatures} />
              </section>
            )}
          </>
        )}
      </div>
    </main>
  )
}
