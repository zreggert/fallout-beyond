import type { BestiaryEntry } from '@/repositories/_types/bestiary-repository.types'
import type { CampaignNpc, NpcCategory } from '@/repositories/_types/campaign-npc-repository.types'

// Like CampaignResult: problems the GM can fix come back as { ok: false }, and
// anything unexpected is thrown.
export type NpcDone = { ok: true } | { ok: false; error: string }

// One bestiary entry as the bestiary page shows it. mine marks the ones this GM
// shared, which they can update or remove.
export type BestiaryListEntry = BestiaryEntry & { mine: boolean }

// Sharing an NPC. replaced means this GM had already shared one with that name,
// and it now matches their NPC.
export type ShareResult =
  { ok: true; entry: BestiaryEntry; replaced: boolean } | { ok: false; error: string }

export type CategoryResult = { ok: true; category: NpcCategory } | { ok: false; error: string }

// A campaign's NPCs, for its GM: essential ones first, then by name.
export type CampaignNpcList = {
  categories: NpcCategory[]
  npcs: CampaignNpc[]
}
