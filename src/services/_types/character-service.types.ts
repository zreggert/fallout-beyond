import type { Character } from '@/repositories/_types/character-repository.types'

// Rule problems the player can fix ("Spend your remaining 2 points") come back
// as { ok: false }. Anything unexpected, like a database error, is thrown.
export type CharacterResult = { ok: true; character: Character } | { ok: false; error: string }
