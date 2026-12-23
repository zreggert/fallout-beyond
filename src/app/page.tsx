import { redirect } from 'next/navigation'
import { signout } from '@/services/auth-service'
import { getMyProfile } from '@/services/profile-service'
import Link from 'next/link'
import { buttonVariants, headingVariants } from '@/components/ui/variant-styles'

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
        <h1 className={`${headingVariants.page} mb-2`}>Hello, {name}</h1>
        <Link href="/characters">My Characters</Link>

        <form action={handleSignOut}>
          <button type="submit" className={`${buttonVariants.danger} w-full`}>
            Sign out
          </button>
        </form>
      </div>
    </main>
  )
}
