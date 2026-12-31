'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const SECTIONS = [
  { href: '/characters', label: 'Characters' },
  { href: '/campaigns', label: 'Campaigns' },
  { href: '/npcs', label: 'NPCs' },
] as const

// The main sections. The one you're in is highlighted, including the pages under
// it (a character's sheet counts as Characters).
export function NavLinks() {
  const pathname = usePathname()

  return (
    <nav aria-label="Main">
      <ul className="flex gap-4 text-sm">
        {SECTIONS.map(({ href, label }) => {
          const current = pathname === href || pathname.startsWith(`${href}/`)
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? 'page' : undefined}
                className={
                  current ? 'font-semibold text-green-300' : 'text-zinc-400 hover:text-green-300'
                }
              >
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
