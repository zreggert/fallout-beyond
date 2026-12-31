import type { CharacterSummary } from '@/repositories/_types/character-repository.types'
import type {
  Campaign,
  InvitePreview,
  RosterEntry,
} from '@/repositories/_types/campaign-repository.types'

// Like CharacterResult: problems the player can fix come back as { ok: false },
// and anything unexpected is thrown.
export type CampaignResult = { ok: true; campaign: Campaign } | { ok: false; error: string }
export type CampaignDone = { ok: true } | { ok: false; error: string }
export type JoinResult = { ok: true; campaignId: string } | { ok: false; error: string }

// The Campaigns page: the ones you run, and the ones your characters are in.
export type MyCampaigns = {
  running: Campaign[]
  playing: Campaign[]
}

// What every tab of a campaign shows above it: its name and GM, and whether the viewer
// is the GM (who gets the NPCs and Encounters tabs).
export type CampaignHeader = {
  id: string
  name: string
  gmName: string
  isGm: boolean
}

// The Overview tab. inviteCode is only filled in for the GM, so the page can't show
// players the link by mistake.
export type CampaignOverview = {
  id: string
  name: string
  synopsis: string
  isGm: boolean
  inviteCode: string | null
}

// The Roster tab.
export type CampaignRoster = {
  id: string
  isGm: boolean
  roster: RosterEntry[]
  // The viewer's own id, so the page can mark their characters (and offer leave).
  myUserId: string
}

// The join page: the campaign behind the code, and which of your characters
// could join it (finished, and not in a campaign already).
export type JoinPage = {
  invite: InvitePreview
  // You have a character in this campaign already.
  alreadyIn: boolean
  characters: CharacterSummary[]
}
