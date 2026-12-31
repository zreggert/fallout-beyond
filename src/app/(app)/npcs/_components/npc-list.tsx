import Link from 'next/link'
import type { StoredNpc } from '@/repositories/_types/npc-repository.types'
import { npcTypeLine } from '@/components/npc/npc-labels'

export function NpcList({ npcs }: { npcs: StoredNpc[] }) {
  return (
    <ul className="space-y-3">
      {npcs.map(({ id, statBlock }) => (
        <li key={id}>
          <Link
            href={`/npcs/${id}`}
            className="block rounded-lg border border-green-900 bg-zinc-900 p-4 hover:border-green-700"
          >
            <p className="font-semibold text-green-300">{statBlock.name}</p>
            <p className="text-sm text-zinc-400">{npcTypeLine(statBlock)}</p>
            {statBlock.keywords.length > 0 && (
              <p className="mt-1 text-xs text-zinc-500">{statBlock.keywords.join(', ')}</p>
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}
