import Link from 'next/link'
import { headingVariants } from '@/components/ui/variant-styles'
import { listMyCampaigns } from '@/services/campaign-service'
import { CampaignList } from './_components/campaign-list'

export default async function CampaignsPage() {
  const { running, playing } = await listMyCampaigns()

  return (
    <main className="flex-1 p-6">
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="flex items-center justify-between">
          <h1 className={headingVariants.page}>Campaigns</h1>
          <Link
            href="/campaigns/new"
            className="rounded border border-green-700 px-4 py-2 text-sm text-green-300 hover:bg-green-950"
          >
            New campaign
          </Link>
        </div>

        <section>
          <h2 className={headingVariants.section}>Running</h2>
          <CampaignList campaigns={running} empty="You aren't running any campaigns yet." />
        </section>
        <section>
          <h2 className={headingVariants.section}>Playing</h2>
          <CampaignList
            campaigns={playing}
            empty="None of your characters are in a campaign. Ask your GM for an invite link."
          />
        </section>
      </div>
    </main>
  )
}
