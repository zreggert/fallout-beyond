import type { Character } from '@/repositories/_types/character-repository.types'

// Rule problems the player can fix ("Spend your remaining 2 points") come back
// as { ok: false }. Anything unexpected, like a database error, is thrown.
export type CharacterResult = { ok: true; character: Character } | { ok: false; error: string }

// Who is looking at a sheet. The owner can change it; the GM of a campaign it's in
// can only read it, and needs to know whose it is and where to go back to.
export type SheetViewer =
  { role: 'owner' } | { role: 'gm'; playerName: string; campaign: { id: string; name: string } }

export type SheetView = { character: Character; viewer: SheetViewer }
