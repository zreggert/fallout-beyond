import Link from 'next/link'
import { headingVariants } from '@/components/ui/variant-styles'
import { NewCharacterForm } from '../_components/new-character-form'

export default function NewCharacterPage() {
  return (
    <main className="min-h-screen bg-zinc-950 p-6">
      <div className="mx-auto max-w-2xl">
        <Link href="/characters" className="text-sm text-zinc-400 hover:text-green-300">
          ← My characters
        </Link>
        <h1 className={`${headingVariants.page} mt-2 mb-6`}>Create A Character</h1>
        <NewCharacterForm />
      </div>
    </main>
  )
}
