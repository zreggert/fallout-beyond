import Link from 'next/link'
import { NewCharacterForm } from '../_components/new-character-form'

export default function NewCharacterPage() {
  return (
    <main className="min-h-screen bg-zinc-950 p-6">
      <div className="mx-auto max-w-2xl">
        <Link href="/characters" className="text-sm text-zinc-400 hover:text-green-300">
          ← My characters
        </Link>
        <h1 className="mt-2 mb-6 text-2xl font-bold text-green-400">Create A Character</h1>
        <NewCharacterForm />
      </div>
    </main>
  )
}
