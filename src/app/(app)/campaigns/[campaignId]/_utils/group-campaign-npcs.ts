import type { NpcCategory } from '@/repositories/_types/campaign-npc-repository.types'

// One heading in the campaign's NPC list. id is null for the NPCs with no category.
export type NpcGroup<T> = {
  id: string | null
  name: string
  npcs: T[]
}

// The campaign's NPCs under their categories, in the categories' order, with the
// uncategorized ones last. Categories with no NPCs are left out. Each group keeps
// the order the NPCs came in (essenetial first, then by name).
export function groupCampaignNpcs<T extends { categoryId: string | null }>(
  npcs: T[],
  categories: Pick<NpcCategory, 'id' | 'name'>[],
): NpcGroup<T>[] {
  const groups: NpcGroup<T>[] = categories.map(({ id, name }) => ({
    id,
    name,
    npcs: npcs.filter((npc) => npc.categoryId === id),
  }))

  // An NPC whose category isn't in the list counts as uncategorized.
  const known = new Set(categories.map(({ id }) => id))
  groups.push({
    id: null,
    name: 'No category',
    npcs: npcs.filter((npc) => npc.categoryId === null || !known.has(npc.categoryId)),
  })

  return groups.filter((group) => group.npcs.length > 0)
}
