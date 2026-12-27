import { headingVariants } from '@/components/ui/variant-styles'
import { listMyCampaigns } from '@/services/campaign-service'
import { CampaignList } from './_components/campaign-list'
import { NewCampaignForm } from './_components/new-campaign-form'

export default async function CampaignsPage() {
  const { running, playing } = await listMyCampaigns()

  return (
    <main className="flex-1 p-6">
      <div className="mx-auto max-w-2xl space-y-8">
        <h1 className={headingVariants.page}>Campaigns</h1>

        <section>
          <h2 className={headingVariants.section}>Running</h2>
          <CampaignList campaigns={running} empty="You aren't running any campaigns yet." />
          <div className="mt-4">
            <NewCampaignForm />
          </div>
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
