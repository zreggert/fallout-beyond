import type { Perk } from '@/domain/schema/sheet.schema'
import { fieldVariants } from '@/components/ui/variant-styles'

type PerkStepProps = {
  perks: Perk[]
  // How many perks the character takes at creation: 1, or 2 for a Survivor
  // with one trait.
  required: number
  onChange: (perks: Perk[]) => void
}

type PerkText = { name: string; notes: string }

// One name and description box per perk. A slot with both fields empty means
// "no perk yet", so it's left out of the sheet. If the player has more perks
// than they need (say, after changing traits), the extra slots stay visible
// so they can clear them.
export function PerkStep({ perks, required, onChange }: PerkStepProps) {
  const slots = Array.from({ length: Math.max(required, perks.length) }, (_, i) => perks[i])

  function update(index: number, changes: Partial<PerkText>) {
    const next = slots.map((perk, i) => {
      if (i !== index) return perk
      const text = { name: perk?.name ?? '', notes: perk?.notes ?? '', ...changes }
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
        Choose {required === 1 ? 'one perk' : `${required} perks`} from the rulebook. Write what
        each does in your own words, so it&apos;s on your sheet when you need it.
      </p>
      {perks.length > required && (
        <p className="text-sm text-amber-300">
          You have more perks than you need now. Clear the extra one to continue.
        </p>
      )}
      {/* Keyed by position: a perk gets its id when the first letter is typed,
          and keying by id would remount the box and lose the cursor. */}
      {slots.map((perk, index) => (
        <div key={index} className="space-y-3">
          <div>
            <label htmlFor={`perk-name-${index}`} className={fieldVariants.label}>
              {slots.length > 1 ? `Perk ${index + 1} name` : 'Perk name'}
            </label>
            <input
              id={`perk-name-${index}`}
              value={perk?.name ?? ''}
              onChange={(event) => update(index, { name: event.target.value })}
              maxLength={100}
              autoComplete="off"
              className={fieldVariants.input}
            />
          </div>
          <div>
            <label htmlFor={`perk-notes-${index}`} className={fieldVariants.label}>
              What it does
            </label>
            <textarea
              id={`perk-notes-${index}`}
              value={perk?.notes ?? ''}
              onChange={(event) => update(index, { notes: event.target.value })}
              maxLength={5000}
              rows={4}
              className={fieldVariants.input}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
