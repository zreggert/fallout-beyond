import Link from 'next/link'
import type { Campaign } from '@/repositories/_types/campaign-repository.types'

type CampaignListProps = {
  campaigns: Campaign[]
  // What to say when there are none.
  empty: string
}

export function CampaignList({ campaigns, empty }: CampaignListProps) {
  if (campaigns.length === 0) return <p className="text-sm text-zinc-400">{empty}</p>

  return (
    <ul className="space-y-3">
      {campaigns.map((campaign) => (
        <li key={campaign.id}>
          <Link
            href={`/campaigns/${campaign.id}`}
            className="block rounded-lg border border-green-900 bg-zinc-900 p-4 font-semibold text-green-300 hover:border-green-700"
          >
            {campaign.name}
          </Link>
        </li>
      ))}
    </ul>
  )
}
