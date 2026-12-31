import { Suspense } from 'react'
import { CampaignShell } from './_components/campaign-shell'
import { PageLoading } from './_components/loading-panels'

// Every tab of a campaign: its name and GM at the top, the tabs down the side
// (along the top on small screens), and the open tab. The campaign is loaded
// here, so this needs its own Suspense: loading.tsx only covers the tabs below
// the layout, not the layout itself.
export default function CampaignLayout({
  children,
  params,
}: LayoutProps<'/campaigns/[campaignId]'>) {
  return (
    <Suspense fallback={<PageLoading />}>
      <CampaignShell params={params}>{children}</CampaignShell>
    </Suspense>
  )
}
