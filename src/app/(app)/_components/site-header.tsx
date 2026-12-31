import Link from 'next/link'
import { Suspense } from 'react'
import { NavLinks } from './nav-links'
import { UserMenu } from './user-menu'

export function SiteHeader() {
  return (
    <header className="border-b border-green-900 bg-zinc-900">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3">
        <Link href="/" className="font-bold tracking-wide text-green-400 uppercase">
          Fallout Beyond
        </Link>
        <Suspense fallback={null}>
          <NavLinks />
        </Suspense>
        <div className="ml-auto">
          <Suspense fallback={null}>
            <UserMenu />
          </Suspense>
        </div>
      </div>
    </header>
  )
}
