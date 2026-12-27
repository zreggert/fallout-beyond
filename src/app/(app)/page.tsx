import Link from 'next/link'
import { headingVariants } from '@/components/ui/variant-styles'
import { getMyProfile } from '@/services/profile-service'

const SECTIONS = [
  {
    href: '/characters',
    title: 'Characters',
    text: 'Make a character and keep their sheet up to date during play.',
  },
  {
    href: '/campaigns',
    title: 'Campaigns',
    text: 'Run a campaign for your group, or join one with a character.',
  },
] as const

// The home page: a welcome and the two main sections. Signing out is in the
// header now.
export default async function HomePage() {
  const profile = await getMyProfile()

  return (
    <main className="flex-1 p-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <h1 className={headingVariants.page}>Welcome back, {profile.displayName}</h1>
        <ul className="grid gap-4 sm:grid-cols-2">
          {SECTIONS.map(({ href, title, text }) => (
            <li key={href}>
              <Link
                href={href}
                className="block h-full rounded-lg border border-green-900 bg-zinc-900 p-5 hover:border-green-600"
              >
                <h2 className="mb-1 text-lg font-semibold text-green-300">{title}</h2>
                <p className="text-sm text-zinc-400">{text}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
