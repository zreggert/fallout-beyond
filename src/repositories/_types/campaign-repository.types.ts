import type { Tables } from '@/lib/supabase/types/database.types'

export type Campaign = {
  id: string
  name: string
  gmId: string
  // The secret part of the invite link. Only the GM should be shown it;
  // the service leaves it out for players.
  inviteCode: string
  synopsis: string
  createdAt: string
}

// One character in a campaign, as the party list shows it. Players see this for everyone
// in their campaign but never the sheets.
export type RosterEntry = {
  characterId: string
  characterName: string
  origin: string | null
  level: number
  ownerId: string
  playerName: string | null
}

// What the join page shows before the player has joined.
export type InvitePreview = {
  id: string
  name: string
  gmName: string | null
}

// What can go wrong joining, so the service can say which.
export type JoinOutcome =
  | { ok: true; campaignId: string }
  | { ok: false; reason: 'invalid-code' | 'cannot-join' | 'runs-campaign' }

export type CampaignRow = Tables<'campaigns'>

// The database functions return these. The generated types say every column is text,
// but display_name and origin can be null, so they're widened here.
export type RosterRow = {
  character_id: string
  character_name: string
  origin: string | null
  level: number
  owner_id: string
  player_name: string | null
}

export type InviteRow = {
  id: string
  name: string
  gm_name: string | null
}
