import { headingVariants } from '@/components/ui/variant-styles'
import { requireCampaignIRun } from '@/services/campaign-service'

// The Encounters tab, for the GM only.
export default async function CampaignEncountersPage(
  props: PageProps<'/campaigns/[campaignId]/encounters'>,
) {
  const { campaignId } = await props.params
  await requireCampaignIRun(campaignId)

  return (
    <section>
      <h2 className={headingVariants.section}>Encounters</h2>
      <div className="rounded-lg border border-green-900 bg-zinc-900 p-8 text-center">
        <p className="text-sm text-zinc-400">
          Coming soon: set up fights with this campaign&apos;s NPCs, roll initiative with the party,
          and track HP as the fight goes.
        </p>
      </div>
    </section>
  )
}
