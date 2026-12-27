import Link from 'next/link'
import { headingVariants } from '@/components/ui/variant-styles'
import { listMyCharacters } from '@/services/character-service'
import { CharacterList } from './_components/character-list'

export default async function MyCharactersPage() {
  const characters = await listMyCharacters()

  return (
    <main className="min-h-screen bg-zinc-950 p-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className={headingVariants.page}>My characters</h1>
          <Link
            href="/characters/new"
            className="rounded border border-green-700 px-4 py-2 text-sm text-green-300 hover:bg-green-950"
          >
            New character
          </Link>
        </div>

        {characters.length === 0 ? (
          <div className="rounded-lg border border-green-900 bg-zinc-900 p-8 text-center">
            <p className="mb-4 text-zinc-400">No characters yet.</p>
            <Link href="/characters/new" className="text-green-400 underline hover:text-green-300">
              Create your first character
            </Link>
          </div>
        ) : (
          <CharacterList characters={characters} />
        )}
      </div>
    </main>
  )
}
