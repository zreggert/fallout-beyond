import { sheetVariants } from '@/components/ui/variant-styles'
import { locationDR } from '@/domain/rules/armor'
import { maxHP } from '@/domain/rules/derived-stats'
import { LOCATIONS, type LocationName } from '@/domain/rules/reference-data'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'
import { OneStepTracker } from './one-step-tracker'

type HealthPanelProps = {
  characterId: string
  sheet: CharacterSheet
  level: number
}

// Health laid out like the body on the paper sheet:
//   Health    Head    Poison DR
//   Left Arm  Torso   Right Arm
//   Left Leg          Right Leg
export function HealthPanel({ characterId, sheet, level }: HealthPanelProps) {
  // One hit location's box. Inside HealthPanel so it can use the props above.
  function location(name: LocationName) {
    const roll = LOCATIONS.find((l) => l.name === name)?.roll
    const dr = locationDR(sheet.armor, name)

    return (
      <div className={`text-xs ${sheetVariants.box}`}>
        <p className={sheetVariants.label}>
          {name} <span className="font-normal text-zinc-500">({roll})</span>
        </p>
        <dl className="grid grid-cols-[1fr_auto] gap-x-2 px-2 py-1 text-zinc-300">
          <dt>Phys. DR</dt>
          <dd className="text-right font-semibold">{dr.physical}</dd>
          <dt>En. DR</dt>
          <dd className="text-right font-semibold">{dr.energy}</dd>
          <dt>Rad. DR</dt>
          <dd className="text-right font-semibold">{dr.radiation}</dd>
        </dl>
        <div className="flex flex-col items-center border-t border-zinc-800 py-1">
          <p className="text-[10px] tracking-wide text-zinc-500 uppercase">HP</p>
          <OneStepTracker
            characterId={characterId}
            label={`${name} HP`}
            value={sheet.locationHp[name]}
            target={{ type: 'adjustLocationHp', location: name }}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      <div className={`text-xs ${sheetVariants.box}`}>
        <p className={sheetVariants.label}>Health</p>
        <dl className="grid grid-cols-[1fr_auto] gap-x-2 px-2 py-1 text-zinc-300">
          <dt>Max HP</dt>
          <dd className="text-right font-semibold">{maxHP(sheet.special, level)}</dd>
          <dt>Current</dt>
          <dd className="text-right font-semibold">{sheet.hpCurrent}</dd>
        </dl>
      </div>
      {location('Head')}
      <div className={`text-xs ${sheetVariants.box}`}>
        <p className={sheetVariants.label}>Poison DR</p>
        <div className="py-2">
          <OneStepTracker
            characterId={characterId}
            label="Poison DR"
            value={sheet.poisonDR}
            target={{ type: 'adjust', field: 'poisonDR' }}
          />
        </div>
      </div>

      {location('Left Arm')}
      {location('Torso')}
      {location('Right Arm')}

      {location('Left Leg')}
      {/* Empty middle cell, like the gap between the legs on the paper sheet. */}
      <div />
      {location('Right Leg')}
    </div>
  )
}
