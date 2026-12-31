import { headingVariants } from '@/components/ui/variant-styles'
import { CampaignNpcs } from '../_components/campaign-npcs'

// The NPCs tab, for the GM only. Players get the 404 page (from the service), as
// the tab isn't theirs
export default async function CampaignNpcsPage(props: PageProps<'/campaigns/[campaignId]/npcs'>) {
  const { campaignId } = await props.params

  return (
    <section>
      <h2 className={headingVariants.section}>NPCs</h2>
      <p className="mb-3 text-sm text-zinc-400">Only you see these.</p>
      <CampaignNpcs campaignId={campaignId} />
    </section>
  )
}
