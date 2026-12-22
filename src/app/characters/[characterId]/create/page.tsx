import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getMyCharacter } from '@/services/character-service'
import { CreationWizard } from '../../_components/creation-wizard'

export default async function CreateCharacterPage(
  props: PageProps<'/characters/[characterId]/create'>,
) {
  const { characterId } = await props.params
  const character = await getMyCharacter(characterId)

  // Finished characters don't go back through the wizard.
  if (character.creationComplete) redirect(`/characters/${characterId}`)

  return (
    <main className="min-h-screen bg-zinc-950 p-6">
      <div className="mx-auto max-w-3xl">
        <Link href="/characters" className="text-sm text-zinc-400 hover:text-green-300">
          ← My characters
        </Link>
        <h1 className="mt-2 mb-6 text-2xl font-bold text-green-400">Create your character</h1>
        <CreationWizard character={character} />
      </div>
    </main>
  )
}
