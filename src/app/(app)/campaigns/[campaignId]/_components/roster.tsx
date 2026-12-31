import Link from 'next/link'
import { isOriginId } from '@/domain/rules/character-creation'
import { getOrigin } from '@/domain/rules/reference-data'
import type { CampaignRoster } from '@/services/_types/campaign-service.types'
import { RosterAction } from './roster-action'

function originName(origin: string | null): string {
  return isOriginId(origin) ? getOrigin(origin).name : 'No origin'
}

// Everyone in the campaign: name, origin, level and player. Your own characters
// link to their sheets and can leave; the GM can open every sheet (read-only
// for other players' characters) and remove anyone.
export function Roster({ campaign }: { campaign: CampaignRoster }) {
  if (campaign.roster.length === 0) {
    return (
      <p className="text-sm text-zinc-400">
        No characters yet.{campaign.isGm && ' Send your players the invite link.'}
      </p>
    )
  }

  return (
    <ul className="space-y-3">
      {campaign.roster.map((entry) => {
        const mine = entry.ownerId === campaign.myUserId
        const canOpen = mine || campaign.isGm

        return (
          <li
            key={entry.characterId}
            className="flex items-center justify-between gap-4 rounded-lg border border-green-900 bg-zinc-900 p-4"
          >
            <div>
              {canOpen ? (
                <Link
                  href={`/characters/${entry.characterId}`}
                  className="font-semibold text-green-300 underline-offset-2 hover:underline"
                >
                  {entry.characterName}
                </Link>
              ) : (
                <p className="font-semibold text-green-300">{entry.characterName}</p>
              )}
              <p className="text-sm text-zinc-400">
                {originName(entry.origin)} · Level {entry.level} ·{' '}
                {mine ? 'You' : (entry.playerName ?? 'Wastelander')}
              </p>
            </div>
            {/* Your own character leaves; the GM removes everyone else's. */}
            {mine ? (
              <RosterAction
                kind="leave"
                campaignId={campaign.id}
                characterId={entry.characterId}
                characterName={entry.characterName}
              />
            ) : (
              campaign.isGm && (
                <RosterAction
                  kind="remove"
                  campaignId={campaign.id}
                  characterId={entry.characterId}
                  characterName={entry.characterName}
                />
              )
            )}
          </li>
        )
      })}
    </ul>
  )
}
