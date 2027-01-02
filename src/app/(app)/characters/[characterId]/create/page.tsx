import Link from 'next/link'
import { redirect } from 'next/navigation'
import { headingVariants } from '@/components/ui/variant-styles'
import { getCatalog } from '@/services/catalog-service'
import { getMyCharacter } from '@/services/character-service'
import { CreationWizard } from '../../_components/creation-wizard'

export default async function CreateCharacterPage(
  props: PageProps<'/characters/[characterId]/create'>,
) {
  const { characterId } = await props.params
  const [character, catalog] = await Promise.all([getMyCharacter(characterId), getCatalog()])

  // Finished characters don't go back through the wizard.
  if (character.creationComplete) redirect(`/characters/${characterId}`)

  return (
    <main className="flex-1 p-6">
      <div className="mx-auto max-w-3xl">
        <Link href="/characters" className="text-sm text-zinc-400 hover:text-green-300">
          ← My characters
        </Link>
        <h1 className={`${headingVariants.page} mt-2 mb-6`}>Create your character</h1>
        <CreationWizard character={character} perkList={catalog.perks} />
      </div>
    </main>
  )
}
