import Link from 'next/link'
import { headingVariants } from '@/components/ui/variant-styles'
import { getJoinPage } from '@/services/campaign-service'
import { JoinForm } from './_components/join-form'

const panel = 'rounded-lg border border-green-900 bg-zinc-900 p-6'

// Where an invite link goes. Logged-out players are sent to log in first and
// come back here afterwards (see proxy.ts)
export default async function JoinPage(props: PageProps<'/campaigns/join/[code]'>) {
  const { code } = await props.params
  const join = await getJoinPage(code)

  return (
    <main className="flex-1 p-6">
      <div className="mx-auto max-w-md">
        {!join ? (
          <div className={panel}>
            <h1 className={`${headingVariants.page} mb-2`}>Invite link not working</h1>
            <p className="text-zinc-400">
              This invite link no longer works. Ask your GM for a new one.
            </p>
          </div>
        ) : (
          <div className={`${panel} space-y-6`}>
            <div>
              <p className="text-sm text-zinc-400">You&apos;re invited to</p>
              <h1 className={headingVariants.page}>{join.invite.name}</h1>
              <p className="text-sm text-zinc-400">GM: {join.invite.gmName ?? 'Wastelander'}</p>
            </div>
            {join.alreadyIn && (
              <p className="text-sm text-zinc-300">
                You&apos;re already part of this campaign.{' '}
                <Link
                  href={`/campaigns/${join.invite.id}`}
                  className="text-green-400 underline hover:text-green-300"
                >
                  Go to campaign
                </Link>
              </p>
            )}

            {join.characters.length > 0 ? (
              <JoinForm code={code} characters={join.characters} />
            ) : (
              <p className="text-sm text-zinc-400">
                You have no finished characters free to join. A character can be in one campaign at
                a time, so take one out of its campaign first, or{' '}
                <Link
                  href="/characters/new"
                  className="text-green-400 underline hover:text-green-300"
                >
                  create a character
                </Link>{' '}
                and come back to this link.
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
