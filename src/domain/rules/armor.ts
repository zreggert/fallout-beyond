import type { LocationName } from './reference-data'
import type { Armor } from '@/domain/schema/sheet.schema'

export type DamageResistance = {
  physical: number
  energy: number
  radiation: number
}

// The DR a hit location gets from armor: every equipped piece worn there, plus
// equipped pieces that cover the whole body ('All'). Pieces in the pack don't count.
export function locationDR(armor: Armor[], location: LocationName): DamageResistance {
  return armor
    .filter((piece) => piece.equipped && (piece.location === location || piece.location === 'All'))
    .reduce(
      (total, piece) => ({
        physical: total.physical + piece.physicalDR,
        energy: total.energy + piece.energyDR,
        radiation: total.radiation + piece.radiationDR,
      }),
      { physical: 0, energy: 0, radiation: 0 },
    )
}
