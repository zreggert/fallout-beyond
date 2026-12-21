import { redirect } from 'next/navigation'
import { signout } from '@/services/auth-service'
import { getMyProfile } from '@/services/profile-service'

export default async function HomePage() {
  const profile = await getMyProfile()

  const name: string = profile.displayName
  const avatarUrl: string | null = profile.avatarUrl

  async function handleSignOut() {
    'use server'
    await signout()
    redirect('/login')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 p-6">
      <div className="w-full max-w-sm rounded-lg border border-green-900 bg-zinc-900 p-8 text-center">
        {avatarUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt=""
            width={80}
            height={80}
            className="mx-auto mb-4 rounded-full border-2 border-green-700"
          />
        )}
        <h1 className="mb-2 text-2xl font-bold text-green-400">Hello, {name}</h1>
        <p className="mb-6 text-sm text-zinc-400">
          You&apos;re logged in. Characters are coming soon.
        </p>

        <form action={handleSignOut}>
          <button
            type="submit"
            className="w-full rounded border border-zinc-700 px-4 py-2 text-zinc-300 hover:border-red-700 hover:text-red-300"
          >
            Sign out
          </button>
        </form>
      </div>
    </main>
  )
}
