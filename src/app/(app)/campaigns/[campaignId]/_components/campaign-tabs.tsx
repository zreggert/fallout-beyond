'use client'

import Link from 'next/link'
import { useSelectedLayoutSegment } from 'next/navigation'

// The campaign's tabs. segment is the folder under [campaignId] (null for the Overview,
// which is the campaign's own page). NPCs and Encounters are the GM's.
const TABS = [
  { segment: null, path: '', label: 'Overview', gmOnly: false },
  { segment: 'roster', path: '/roster', label: 'Roster', gmOnly: false },
  { segment: 'npcs', path: '/npcs', label: 'NPCs', gmOnly: true },
  { segment: 'encounters', path: '/encounters', label: 'Encounters', gmOnly: true },
] as const

function tabStyle(current: boolean): string {
  const base = 'block rounded px-3 py-2 text-sm whitespace-nowrap'
  return current
    ? `${base} bg-zinc-900 font-semibold text-green-300`
    : `${base} text-zinc-400 hover:bg-zinc-900 hover:text-green-300`
}

type CampaignTabsProps = {
  campaignId: string
  isGm: boolean
}

// Down the side on wide screens, and a row along the top on narrow ones. The open tab
// is highlighted.
export function CampaignTabs({ campaignId, isGm }: CampaignTabsProps) {
  const openSegment = useSelectedLayoutSegment()
  const tabs = TABS.filter((tab) => isGm || !tab.gmOnly)

  return (
    <nav aria-label="Campaign" className="md:w-44 md:shrink-0">
      <ul className="flex gap-1 overflow-x-auto border-b border-zinc-800 pb-2 md:flex-col md:border-r md:border-b-0 md:pr-4 md:pb-0">
        {tabs.map(({ segment, path, label }) => {
          const current = openSegment === segment
          return (
            <li key={label}>
              <Link
                href={`/campaigns/${campaignId}${path}`}
                aria-current={current ? 'page' : undefined}
                className={tabStyle(current)}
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
