import { headingVariants } from '@/components/ui/variant-styles'
import { getCampaignRoster } from '@/services/campaign-service'
import { Roster } from '../_components/roster'

// The Roster tab: the players' characters in the campaign.
export default async function CampaignRosterPage(
  props: PageProps<'/campaigns/[campaignId]/roster'>,
) {
  const { campaignId } = await props.params
  const campaign = await getCampaignRoster(campaignId)

  return (
    <section>
      <h2 className={headingVariants.section}>Party</h2>
      <Roster campaign={campaign} />
    </section>
  )
}
