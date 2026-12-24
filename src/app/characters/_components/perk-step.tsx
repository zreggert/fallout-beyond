import type { Perk } from '@/domain/schema/sheet.schema'
import { fieldVariants } from '@/components/ui/variant-styles'

type PerkStepProps = {
  perks: Perk[]
  onChange: (perks: Perk[]) => void
}

// At creation a character takes exactly one perk, so this edits perks[0].
export function PerkStep({ perks, onChange }: PerkStepProps) {
  const perk = perks[0]
  const name = perk?.name ?? ''
  const notes = perk?.notes ?? ''

  function update(changes: { name?: string; notes?: string }) {
    const next = { name, notes, ...changes }

    // Both fields empty means "no perk yet".
    if (next.name === '' && next.notes === '') {
      onChange([])
      return
    }

    onChange([
      {
        id: perk?.id ?? crypto.randomUUID(),
        name: next.name,
        rank: 1,
        notes: next.notes,
        levelTaken: 1,
      },
    ])
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-zinc-400">
        Choose one perk from the rulebook. Write what it does in your own words, so it&apos;s on
        your sheet when you need it.
      </p>
      <div>
        <label htmlFor="perk-name" className={fieldVariants.label}>
          Perk name
        </label>
        <input
          id="perk-name"
          value={name}
          onChange={(event) => update({ name: event.target.value })}
          maxLength={100}
          autoComplete="off"
          className={fieldVariants.input}
        />
      </div>
      <div>
        <label htmlFor="perk-notes" className={fieldVariants.label}>
          What it does
        </label>
        <textarea
          id="perk-notes"
          value={notes}
          onChange={(event) => update({ notes: event.target.value })}
          maxLength={5000}
          rows={4}
          className={fieldVariants.input}
        />
      </div>
    </div>
  )
}
