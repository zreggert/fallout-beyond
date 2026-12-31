import Link from 'next/link'
import type { ReactNode } from 'react'
import { headingVariants } from '@/components/ui/variant-styles'
import { getCampaignHeader } from '@/services/campaign-service'
import { CampaignTabs } from './campaign-tabs'
import { RenameCampaign } from './rename-campaign'

type CampaignShellProps = {
  params: Promise<{ campaignId: string }>
  children: ReactNode
}

// The part of the campaign layout that needs the campaign: the header and the tabs,
// with the open tab beside them.
export async function CampaignShell({ params, children }: CampaignShellProps) {
  const { campaignId } = await params
  const campaign = await getCampaignHeader(campaignId)

  return (
    <main className="flex-1 p-6">
      <div className="mx-auto max-w-5xl">
        <div>
          <Link href="/campaigns" className="text-sm text-zinc-400 hover:text-green-300">
            ← Campaigns
          </Link>
          <div className="mt-2 flex items-center justify-between gap-4">
            <h1 className={headingVariants.page}>{campaign.name}</h1>
            {campaign.isGm && <RenameCampaign campaignId={campaign.id} name={campaign.name} />}
          </div>
          <p className="text-sm text-zinc-400">
            {campaign.isGm ? "You're the GM" : `GM: ${campaign.gmName}`}
          </p>
        </div>
        <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-start">
          <CampaignTabs campaignId={campaign.id} isGm={campaign.isGm} />
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </main>
  )
}
