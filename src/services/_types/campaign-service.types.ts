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

// One campaign as its page shows it. inviteCode is only filled in for the GM,
// so the page can't show players the link by mistake.
export type CampaignView = {
  id: string
  name: string
  gmName: string
  isGm: boolean
  inviteCode: string | null
  roster: RosterEntry[]
  // The viewer's own id, so the page can mark their characters (and offer Leave).
  myUserId: string
}

// The join page: the campaign behind the code, and which of your characters
// could join it (finished, and not in a campaign already).
export type JoinPage = {
  invite: InvitePreview
  // You run this campaign or have a character in it, so its page will open.
  alreadyIn: boolean
  characters: CharacterSummary[]
}
