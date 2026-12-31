import { headingVariants } from '@/components/ui/variant-styles'
import { getCampaignOverview } from '@/services/campaign-service'
import { DeleteCampaignButton } from './_components/delete-campaign-button'
import { EditSynopsis } from './_components/edit-synopsis'
import { InviteLink } from './_components/invite-link'

// The Overview tab: the GM's synopsis for everyone, and for the GM the invite
// link and Delete.
export default async function CampaignOverviewPage(props: PageProps<'/campaigns/[campaignId]'>) {
  const { campaignId } = await props.params
  const campaign = await getCampaignOverview(campaignId)

  return (
    <div className="space-y-8">
      <section>
        <div className="mb-2 flex items-center justify-between gap-4">
          <h2 className={`${headingVariants.section} mb-0`}>Synopsis</h2>
          {campaign.isGm && <EditSynopsis campaignId={campaign.id} synopsis={campaign.synopsis} />}
        </div>
        {campaign.synopsis ? (
          <p className="text-sm whitespace-pre-line text-zinc-300">{campaign.synopsis}</p>
        ) : (
          <p className="text-sm text-zinc-500">
            {campaign.isGm
              ? 'No synopsis yet. Write a few lines about the campaign for your players.'
              : "The GM hasn't written a synopsis yet."}
          </p>
        )}
      </section>

      {/* Only the GM gets the code from the service, so players never see this. */}
      {campaign.inviteCode && (
        <section>
          <h2 className={headingVariants.section}>Invite link</h2>
          <InviteLink campaignId={campaign.id} inviteCode={campaign.inviteCode} />
        </section>
      )}

      {campaign.isGm && (
        <section>
          <DeleteCampaignButton campaignId={campaign.id} name={campaign.name} />
        </section>
      )}
    </div>
  )
}
