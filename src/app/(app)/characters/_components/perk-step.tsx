import { CREATION_LEVEL } from '@/domain/rules/perks'
import type { OriginId } from '@/domain/rules/reference-data'
import type { PerkTemplate } from '@/domain/schema/catalog.schema'
import type { CharacterSheet, Perk } from '@/domain/schema/sheet.schema'
import { PerkFields, type PerkText } from './perk-fields'

type PerkStepProps = {
  origin: OriginId
  sheet: CharacterSheet
  // How many perks the character takes at creation: 1, or 2 for a Survivor
  // with one trait.
  required: number
  perkList: PerkTemplate[]
  onChange: (perks: Perk[]) => void
}

// One perk picker and description box per perk. A slot with both fields empty means
// "no perk yet", so it's left out of the sheet. If the player has more perks
// than they need (say, after changing traits), the extra slots stay visible
// so they can clear them.
export function PerkStep({ origin, sheet, required, perkList, onChange }: PerkStepProps) {
  const { perks } = sheet
  const slots = Array.from({ length: Math.max(required, perks.length) }, (_, i) => perks[i])

  function update(index: number, text: PerkText) {
    const next = slots.map((perk, i) => {
      if (i !== index) return perk
      if (text.name === '' && text.notes === '') return undefined
      return {
        id: perk?.id ?? crypto.randomUUID(),
        rank: 1,
        levelTaken: 1,
        ...text,
      }
    })
    onChange(next.filter((perk) => perk !== undefined))
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-zinc-400">
        Choose {required === 1 ? 'one perk' : `${required} perks`}. The list only shows perks you
        meet the requirements for. Write what each does in your own words, so it&apos;s on your
        sheet when you need it.
      </p>
      {perks.length > required && (
        <p className="text-sm text-amber-300">
          You have more perks than you need now. Clear the extra one to continue.
        </p>
      )}
      {/* Keyed by position: a perk gets its id once its slot is used,
          and keying by id would remount the boxes and lose the cursor. */}
      {slots.map((perk, index) => (
        <PerkFields
          key={index}
          label={slots.length > 1 ? `Perk ${index + 1}` : 'Perk'}
          value={{ name: perk?.name ?? '', notes: perk?.notes ?? '' }}
          onChange={(text) => update(index, text)}
          perkList={perkList}
          taker={{
            origin,
            level: CREATION_LEVEL,
            sheet,
            otherPerks: perks.filter((other) => other !== perk).map((other) => other.name),
          }}
        />
      ))}
    </div>
  )
}
