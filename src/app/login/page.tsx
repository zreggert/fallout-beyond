import { headingVariants } from '@/components/ui/variant-styles'
import LoginButton from './_components/login-button'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { error } = await searchParams

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 p-6">
      <div className="w-full max-w-sm rounded-lg border border-green-900 bg-zinc-900 p-8 text-center">
        <h1 className={`${headingVariants.page} mb-2`}>Fallout Beyond</h1>
        <p className="mb-6 text-sm text-zinc-400">
          Log in with your Discord account to see your characters and your group.
        </p>

        {typeof error === 'string' && (
          <p className="mb-4 rounded border border-red-800 bg-red-950 p-2 text-sm text-red-300">
            Login failed: {error}
          </p>
        )}

        <LoginButton />
      </div>
    </main>
  )
}
