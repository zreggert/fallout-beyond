import Link from 'next/link'
import { headingVariants } from '@/components/ui/variant-styles'
import { NewCampaignForm } from '../_components/new-campaign-form'

// Start a campaign, as its GM. On success the form goes to the new campaign.
export default function NewCampaignPage() {
  return (
    <main className="flex-1 p-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <Link href="/campaigns" className="text-sm text-zinc-400 hover:text-green-300">
            ← Campaigns
          </Link>
          <h1 className={`${headingVariants.page} mt-2`}>New campaign</h1>
          <p className="mt-1 text-sm text-zinc-400">
            You&apos;ll be its GM. Once it&apos;s made, send your players its invite link.
          </p>
        </div>
        <NewCampaignForm />
      </div>
    </main>
  )
}
