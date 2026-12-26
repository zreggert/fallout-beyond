import { SPECIAL_KEYS, SPECIAL_NAMES, type OriginId } from '@/domain/rules/reference-data'
import {
  ARM_ATTACHMENTS,
  ORIGIN_TRAITS,
  getTrait,
  traitEffects,
  type ArmAttachment,
  type Trait,
  type TraitId,
} from '@/domain/rules/traits'
import type { CharacterSheet, TraitChoice } from '@/domain/schema/sheet.schema'

type TraitPickerProps = {
  origin: OriginId
  sheet: CharacterSheet
  onChange: (changes: Pick<CharacterSheet, 'traitChoices' | 'armAttachments'>) => void
  // The wizard warns that changing traits resets attributes and skills. The
  // sheet's Finish your origin dialog doesn't reset anything, so it hides it.
  showResetNote?: boolean
}

const OPTION =
  'flex cursor-pointer gap-3 rounded-lg border border-zinc-700 bg-zinc-900 p-3 has-checked:border-green-500 has-checked:bg-green-950/40 has-disabled:cursor-not-allowed has-disabled:opacity-50'

// The origin's traits on the Origin step: the fixed ones to read, or the
// choices (Survivor, Vault Dweller), plus Gifted's attributes and Mister
// Handy's arm attachments.
export function TraitPicker({ origin, sheet, onChange, showResetNote = true }: TraitPickerProps) {
  const rule = ORIGIN_TRAITS[origin]
  const { armAttachments } = traitEffects(origin, sheet)
  const { traitChoices } = sheet

  function setChoices(next: TraitChoice[]) {
    onChange({ traitChoices: next, armAttachments: sheet.armAttachments })
  }

  function toggleTrait(id: TraitId) {
    if (traitChoices.some((choice) => choice.id === id)) {
      setChoices(traitChoices.filter((choice) => choice.id !== id))
    } else if ('choose' in rule && rule.choose === 1) {
      setChoices([{ id, attributes: [] }])
    } else {
      setChoices([...traitChoices, { id, attributes: [] }])
    }
  }

  function toggleAttachment(attachment: ArmAttachment) {
    const chosen = sheet.armAttachments
    onChange({
      traitChoices,
      armAttachments: chosen.includes(attachment)
        ? chosen.filter((a) => a !== attachment)
        : [...chosen, attachment],
    })
  }

  return (
    <div className="space-y-6">
      {'fixed' in rule ? (
        rule.fixed.length > 0 && (
          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-green-300">Trait</h3>
            {rule.fixed.map((id) => (
              <TraitText key={id} trait={getTrait(id)} />
            ))}
          </section>
        )
      ) : (
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-semibold text-green-300">
            Traits: choose {rule.choose}
            {rule.perkInstead && `, or ${rule.choose - 1} and an extra perk`}
          </legend>
          {rule.from.map((id) => {
            const trait = getTrait(id)
            const choice = traitChoices.find((c) => c.id === id)
            const full = traitChoices.length >= rule.choose
            const note = rule.notes?.[id]

            return (
              <div key={id} className="space-y-2">
                <label className={OPTION}>
                  <input
                    type={rule.choose === 1 ? 'radio' : 'checkbox'}
                    name="trait"
                    checked={choice !== undefined}
                    disabled={!choice && full && rule.choose > 1}
                    onChange={() => toggleTrait(id)}
                    className="mt-1 accent-green-500"
                  />
                  <span>
                    <TraitText trait={trait} />
                    {note && <span className="mt-1 block text-xs text-amber-300">{note}</span>}
                  </span>
                </label>
                {choice && 'pickedAttributes' in trait.effects && (
                  <AttributePicker
                    count={trait.effects.pickedAttributes}
                    chosen={choice.attributes}
                    onChange={(attributes) =>
                      setChoices(traitChoices.map((c) => (c.id === id ? { ...c, attributes } : c)))
                    }
                  />
                )}
              </div>
            )
          })}
        </fieldset>
      )}

      {armAttachments > 0 && (
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-semibold text-green-300">
            Arm attachments: choose {armAttachments}
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {ARM_ATTACHMENTS.map((attachment) => {
              const checked = sheet.armAttachments.includes(attachment)
              return (
                <label key={attachment} className={OPTION}>
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!checked && sheet.armAttachments.length >= armAttachments}
                    onChange={() => toggleAttachment(attachment)}
                    className="accent-green-500"
                  />
                  <span className="text-sm text-zinc-100">{attachment}</span>
                </label>
              )
            })}
          </div>
          <p className="text-xs text-zinc-500">
            Without the Pincer you can&apos;t make unarmed attacks or handle objects, and you
            can&apos;t attempt Lockpick, Repair or Throwing tests. Each weapon attachment comes with
            20 shots of its ammo: add the weapon and ammo on your sheet once it&apos;s finished.
          </p>
        </fieldset>
      )}

      {showResetNote && 'choose' in rule && (
        <p className="text-xs text-zinc-500">
          Changing your traits after S.P.E.C.I.A.L. resets your attributes and skills.
        </p>
      )}
    </div>
  )
}

function TraitText({ trait }: { trait: Trait }) {
  return (
    <span className="block">
      <span className="block font-semibold text-zinc-100">{trait.name}</span>
      <span className="block text-sm text-zinc-400">{trait.summary}</span>
    </span>
  )
}

type AttributePickerProps = {
  count: number
  chosen: TraitChoice['attributes']
  onChange: (attributes: TraitChoice['attributes']) => void
}

// The attributes a trait like Gifted raises, as a row of checkboxes.
function AttributePicker({ count, chosen, onChange }: AttributePickerProps) {
  return (
    <fieldset className="ml-8">
      <legend className="mb-1 text-xs text-zinc-400">Raise {count} attributes by 1</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {SPECIAL_KEYS.map((key) => {
          const checked = chosen.includes(key)
          return (
            <label key={key} className="flex items-center gap-1 text-sm text-zinc-200">
              <input
                type="checkbox"
                checked={checked}
                disabled={!checked && chosen.length >= count}
                onChange={() =>
                  onChange(checked ? chosen.filter((k) => k !== key) : [...chosen, key])
                }
                className="accent-green-500"
              />
              <abbr title={SPECIAL_NAMES[key]} className="no-underline">
                {key}
              </abbr>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
