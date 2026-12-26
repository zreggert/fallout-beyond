import type { CharacterSheet } from '@/domain/schema/sheet.schema'

type Inventory = Pick<CharacterSheet, 'weapons' | 'armor' | 'items'>

// Everything the character carries: weapons, armor (worn or packed), and each
// item's weight times how many there are. Ammo isn't counted.
export function carriedWeight({ weapons, armor, items }: Inventory): number {
  const total =
    weapons.reduce((sum, weapon) => sum + weapon.weight, 0) +
    armor.reduce((sum, piece) => sum + piece.weight, 0) +
    items.reduce((sum, item) => sum + item.weight * item.quantity, 0)

  // Weights like 0.1 add up to numbers like 0.30000000000000004; keep one decimal.
  return Math.round(total * 10) / 10
}
