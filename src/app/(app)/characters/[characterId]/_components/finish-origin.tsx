'use client'

import { useState, type SubmitEvent } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { DialogActions } from '@/components/ui/dialog-actions'
import { buttonVariants } from '@/components/ui/variant-styles'
import { originOrCustom } from '@/domain/rules/character-creation'
import {
  completeOrigin,
  needsTraitChoices,
  specialWithNewBonuses,
  tagsToChoose,
  type OriginCompletion,
} from '@/domain/rules/origin-completion'
import { CREATION_LEVEL } from '@/domain/rules/perks'
import { CREATION_RULES, SKILL_NAMES, type SkillName } from '@/domain/rules/reference-data'
import { traitEffects } from '@/domain/rules/traits'
import type { PerkTemplate } from '@/domain/schema/catalog.schema'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'
import { PerkFields } from '../../_components/perk-fields'
import { TraitPicker } from '../../_components/trait-picker'
import { useSheetChange } from '../_hooks/use-sheet-change'

type FinishOriginProps = {
  characterId: string
  origin: string | null
  level: number
  xp: number
  sheet: CharacterSheet
  // The perks to choose from, for a Survivor's extra perk.
  perkList: PerkTemplate[]
  // What's missing, from originCompletionNeeded.
  needed: string
}

// The note at the top of a sheet made before origin traits existed, with a
// button that opens the dialog to catch up.
export function FinishOrigin({ needed, ...props }: FinishOriginProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-amber-700 bg-amber-950/40 p-3">
      <p className="text-sm text-amber-100">
        Your origin has new rules since this character was made. {needed}.
      </p>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`${buttonVariants.primary} ml-auto`}
      >
        Finish your origin
      </button>
      {open && <FinishOriginDialog {...props} onClose={() => setOpen(false)} />}
    </div>
  )
}

type FinishOriginDialogProps = Omit<FinishOriginProps, 'needed'> & { onClose: () => void }

// The traits, tags and perk the origin still needs, in one dialog. It runs the
// same completeOrigin the server does, so the hint under the form is the
// error the save would give.
function FinishOriginDialog({
  characterId,
  origin,
  level,
  xp,
  sheet,
  perkList,
  onClose,
}: FinishOriginDialogProps) {
  const originId = originOrCustom(origin)
  const choosingTraits = needsTraitChoices(originId, sheet)
  const [choices, setChoices] = useState<Pick<CharacterSheet, 'traitChoices' | 'armAttachments'>>({
    traitChoices: sheet.traitChoices,
    armAttachments: sheet.armAttachments,
  })
  const [newTags, setNewTags] = useState<SkillName[]>([])
  const [perkId] = useState(() => crypto.randomUUID())
  const [perk, setPerk] = useState({ name: '', notes: '' })
  const { save, isPending, error } = useSheetChange(characterId)

  // The sheet as it would be with these traits, for the pickers below.
  const draft = choosingTraits ? { ...sheet, ...choices } : sheet
  const effects = traitEffects(originId, draft)
  const tagCount = tagsToChoose(originId, draft)
  const wantsPerk = choosingTraits && effects.extraPerks > 0

  const change: OriginCompletion = {
    type: 'completeOrigin',
    ...choices,
    newTags,
    extraPerk:
      wantsPerk && perk.name.trim() !== ''
        ? { id: perkId, name: perk.name.trim(), notes: perk.notes.trim() }
        : null,
  }
  const preview = completeOrigin({ origin, level, xp, sheet }, change, perkList)

  function toggleTag(skill: SkillName) {
    setNewTags((tags) =>
      tags.includes(skill) ? tags.filter((tag) => tag !== skill) : [...tags, skill],
    )
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (preview.ok) save(change, onClose)
  }

  return (
    <Dialog open onClose={onClose} title="Finish your origin">
      <form onSubmit={submit} className="space-y-6">
        {choosingTraits && (
          <TraitPicker
            origin={originId}
            sheet={draft}
            onChange={setChoices}
            showResetNote={false}
          />
        )}

        {effects.autoTags.length > 0 && (
          <p className="text-sm text-zinc-300">
            {effects.autoTags.join(', ')} {effects.autoTags.length === 1 ? 'is' : 'are'} tagged for
            you.
          </p>
        )}

        {(tagCount > 0 || newTags.length > 0) && (
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-semibold text-green-300">
              New tag skills: choose {tagCount}
            </legend>
            {effects.limitedTags.map((list) => (
              <p key={list.join()} className="text-xs text-zinc-400">
                One of your tag skills must be {list.join(', ')}.
              </p>
            ))}
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {SKILL_NAMES.map((skill) => {
                const tagged = draft.tags.includes(skill) || effects.autoTags.includes(skill)
                const blocked = effects.blockedSkills.includes(skill)
                const checked = tagged || newTags.includes(skill)
                const full = newTags.length >= tagCount
                return (
                  <label
                    key={skill}
                    className="flex items-center gap-2 text-sm text-zinc-200 has-disabled:opacity-50"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={tagged || blocked || (!checked && full)}
                      onChange={() => toggleTag(skill)}
                      className="accent-green-500"
                    />
                    {skill}
                    {blocked && <span className="text-xs text-zinc-500">(needs the Pincer)</span>}
                  </label>
                )
              })}
            </div>
            <p className="text-xs text-zinc-500">
              Each new tag skill gets {CREATION_RULES.tagBonus} ranks.
            </p>
          </fieldset>
        )}

        {wantsPerk && (
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-green-300">Extra perk</legend>
            <PerkFields
              value={perk}
              onChange={setPerk}
              perkList={perkList}
              taker={{
                origin: originId,
                level: CREATION_LEVEL,
                sheet: { ...draft, special: specialWithNewBonuses(originId, sheet, draft) },
                otherPerks: sheet.perks.map((other) => other.name),
              }}
            />
          </fieldset>
        )}

        {!preview.ok && <p className="text-sm text-amber-300">{preview.error}</p>}
        <DialogActions
          isPending={isPending}
          canSave={preview.ok}
          error={error}
          onCancel={onClose}
        />
      </form>
    </Dialog>
  )
}
