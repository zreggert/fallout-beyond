import {
  skillLimits,
  skillPointsLeft,
  skillPointsTotal,
  tagsAllowed,
  toggleTag,
} from '@/domain/rules/character-creation'
import { SKILLS, type OriginId, type SkillName } from '@/domain/rules/reference-data'
import { traitEffects } from '@/domain/rules/traits'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'
import { Stepper } from '@/components/ui/stepper'

type SkillsStepProps = {
  origin: OriginId
  sheet: CharacterSheet
  onChange: (sheet: CharacterSheet) => void
}

export function SkillsStep({ origin, sheet, onChange }: SkillsStepProps) {
  const allowed = tagsAllowed(origin, sheet)
  const tagsFull = sheet.tags.length >= allowed
  const pointsLeft = skillPointsLeft(sheet)
  const { autoTags, limitedTags, blockedSkills } = traitEffects(origin, sheet)

  function adjust(skill: SkillName, amount: number) {
    onChange({ ...sheet, skills: { ...sheet.skills, [skill]: sheet.skills[skill] + amount } })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-x-8 gap-y-1 text-sm text-zinc-300">
        <p>
          Tag skill:{' '}
          <span className={`text-lg font-bold ${tagsFull ? 'text-green-300' : 'text-amber-300'}`}>
            {sheet.tags.length} / {allowed}
          </span>
        </p>
        <p>
          Points left:{' '}
          <span
            className={`text-lg font-bold ${pointsLeft === 0 ? 'text-green-300' : 'text-amber-300'}`}
          >
            {pointsLeft} / {skillPointsTotal(sheet)}
          </span>
        </p>
      </div>
      <p className="text-xs text-zinc-500">
        Tagged skills get 2 free ranks. No skill can go above 3 during creation.
      </p>
      {limitedTags.map((list) => (
        <p key={list.join()} className="text-xs text-amber-300">
          One of your tag skills must be {list.join(', ')}.
        </p>
      ))}

      <ul className="divide-y divide-zinc-800">
        {SKILLS.map((skill) => {
          const tagged = sheet.tags.includes(skill.name)
          const automatic = autoTags.includes(skill.name)
          const blocked = blockedSkills.includes(skill.name)
          const rank = sheet.skills[skill.name]
          const { min, max } = skillLimits(origin, sheet, skill.name)

          return (
            <li key={skill.name} className="flex items-center justify-between gap-4 py-2">
              <label className="flex flex-1 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={tagged}
                  disabled={automatic || blocked || (!tagged && tagsFull)}
                  onChange={() => onChange(toggleTag(origin, sheet, skill.name))}
                  className="accent-green-500"
                />
                <span className={tagged ? 'font-semibold text-green-300' : 'text-zinc-200'}>
                  {skill.name}
                </span>
                <span className="text-xs text-zinc-500">{skill.attr}</span>
                {automatic && <span className="text-xs text-zinc-500">(from your trait)</span>}
                {blocked && <span className="text-xs text-amber-300">(needs the Pincer)</span>}
              </label>
              <div className="flex items-center gap-3">
                <Stepper
                  label={skill.name}
                  value={rank}
                  canDecrease={rank > min}
                  canIncrease={rank < max && pointsLeft > 0}
                  onDecrease={() => adjust(skill.name, -1)}
                  onIncrease={() => adjust(skill.name, 1)}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
