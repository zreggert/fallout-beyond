import { describe, expect, it } from 'vitest'
import { groupCampaignNpcs } from './group-campaign-npcs'

const RAIDERS = { id: 'raiders', name: 'Raiders' }
const TOWN = { id: 'town', name: 'Town' }

// Grouping only looks at the category, so these stand in for campaign NPCs.
const boss = { name: 'Boss', categoryId: 'raiders' }
const scout = { name: 'Scout', categoryId: 'raiders' }
const mayor = { name: 'Mayor', categoryId: 'town' }
const dog = { name: 'Dog', categoryId: null }

describe('groupCampaignNpcs', () => {
  it('puts NPCs under their categories, uncategorised last', () => {
    expect(groupCampaignNpcs([dog, mayor, boss], [RAIDERS, TOWN])).toEqual([
      { id: 'raiders', name: 'Raiders', npcs: [boss] },
      { id: 'town', name: 'Town', npcs: [mayor] },
      { id: null, name: 'No category', npcs: [dog] },
    ])
  })

  it('leaves out empty groups and keeps the order within a group', () => {
    expect(groupCampaignNpcs([scout, boss], [RAIDERS, TOWN])).toEqual([
      { id: 'raiders', name: 'Raiders', npcs: [scout, boss] },
    ])
  })

  it("treats a category that isn't listed as no category", () => {
    const lost = { name: 'Lost', categoryId: 'gone' }
    expect(groupCampaignNpcs([lost], [])).toEqual([{ id: null, name: 'No category', npcs: [lost] }])
  })
})
