import Link from 'next/link'
import { headingVariants } from '@/components/ui/variant-styles'
import { getCampaign } from '@/services/campaign-service'
import { CampaignNpcs } from './_components/campaign-npcs'
import { DeleteCampaignButton } from './_components/delete-campaign-button'
import { InviteLink } from './_components/invite-link'
import { RenameCampaign } from './_components/rename-campaign'
import { Roster } from './_components/roster'

export default async function CampaignPage(props: PageProps<'/campaigns/[campaignId]'>) {
  const { campaignId } = await props.params
  const campaign = await getCampaign(campaignId)

  return (
    <main className="flex-1 p-6">
      <div className="mx-auto max-w-2xl space-y-8">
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

        {/* Only the GM gets the code from the service, so players never see this. */}
        {campaign.inviteCode && (
          <section>
            <h2 className={headingVariants.section}>Invite link</h2>
            <InviteLink campaignId={campaign.id} inviteCode={campaign.inviteCode} />
          </section>
        )}

        <section>
          <h2 className={headingVariants.section}>Party</h2>
          <Roster campaign={campaign} />
        </section>

        {campaign.isGm && (
          <section>
            <h2 className={headingVariants.section}>NPCs</h2>
            <p className="mb-3 text-sm text-zinc-400">Only you see these.</p>
            <CampaignNpcs campaignId={campaign.id} />
          </section>
        )}

        {campaign.isGm && (
          <section>
            <DeleteCampaignButton campaignId={campaign.id} name={campaign.name} />
          </section>
        )}
      </div>
    </main>
  )
}
