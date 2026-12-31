import Link from 'next/link'
import { headingVariants } from '@/components/ui/variant-styles'
import { NpcForm } from '../_components/npc-form'
import { blankCharacter } from '../_utils/npc-defaults'

// A new NPC starts as a level 1 Normal character; the form can change it to a
// creature.
export default function NewNpcPage() {
  return (
    <main className="flex-1 p-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <Link href="/npcs" className="text-sm text-zinc-400 hover:text-green-300">
            ← NPCs
          </Link>
          <h1 className={`${headingVariants.page} mt-2`}>New NPC</h1>
        </div>
        <NpcForm initial={blankCharacter()} />
      </div>
    </main>
  )
}
