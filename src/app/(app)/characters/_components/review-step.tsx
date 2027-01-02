import { headingVariants } from '@/components/ui/variant-styles'
import {
  CREATION_STEPS,
  isOriginId,
  originOrCustom,
  validateCreation,
  type CreationDraft,
} from '@/domain/rules/character-creation'
import { SKILLS, getOrigin } from '@/domain/rules/reference-data'
import { characterTraits, traitEffects } from '@/domain/rules/traits'
import type { PerkTemplate } from '@/domain/schema/catalog.schema'
import { DerivedStatsGrid, SpecialGrid } from './stat-grids'

type ReviewStepProps = {
  draft: CreationDraft
  perkList: PerkTemplate[]
  onGoTo: (step: number) => void
}

export function ReviewStep({ draft, perkList, onGoTo }: ReviewStepProps) {
  const { name, origin, sheet } = draft
  const problem = validateCreation(draft, perkList)
  const skillsWithRanks = SKILLS.filter((skill) => sheet.skills[skill.name] > 0)
  const traits = isOriginId(origin) ? characterTraits(origin, sheet) : []

  return (
    <div className="space-y-6">
      {problem && (
        <div
          role="alert"
          className="rounded border border-amber-700 bg-amber-950/30 p-3 text-sm text-amber-200"
        >
          <p>
            {CREATION_STEPS[problem.step]}: {problem.message}
          </p>
          <button
            type="button"
            onClick={() => onGoTo(problem.step)}
            className="mt-1 underline hover:text-amber-100"
          >
            Go to {CREATION_STEPS[problem.step]}
          </button>
        </div>
      )}
      <section>
        <h2 className="text-xl font-bold text-zinc-100">{name}</h2>
        <p className="text-sm text-zinc-400">
          {isOriginId(origin) ? getOrigin(origin).name : 'No origin'} - Level 1
        </p>
      </section>

      {(traits.length > 0 || sheet.armAttachments.length > 0) && (
        <section>
          <h3 className={headingVariants.section}>Traits</h3>
          <ul className="space-y-1 text-sm">
            {traits.map((trait) => {
              const attributes = sheet.traitChoices.find((c) => c.id === trait.id)?.attributes
              return (
                <li key={trait.id} className="font-semibold text-zinc-100">
                  {trait.name}
                  {attributes && attributes.length > 0 && (
                    <span className="ml-1 font-normal text-zinc-400">
                      (+1 {attributes.join(', ')})
                    </span>
                  )}
                </li>
              )
            })}
            {sheet.armAttachments.length > 0 && (
              <li className="text-zinc-300">Arm attachments: {sheet.armAttachments.join(', ')}</li>
            )}
          </ul>
        </section>
      )}

      <section>
        <h3 className={headingVariants.section}>S.P.E.C.I.A.L.</h3>
        <SpecialGrid special={sheet.special} />
      </section>

      <section>
        <h3 className={headingVariants.section}>Derived stats</h3>
        <DerivedStatsGrid
          special={sheet.special}
          level={1}
          traits={traitEffects(originOrCustom(origin), sheet)}
        />
      </section>

      <section>
        <h3 className={headingVariants.section}>Skills</h3>
        {skillsWithRanks.length === 0 ? (
          <p className="text-sm text-zinc-500">No skill ranks yet.</p>
        ) : (
          <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
            {skillsWithRanks.map((skill) => {
              const tagged = sheet.tags.includes(skill.name)
              return (
                <li key={skill.name} className="flex justify-between text-sm">
                  <span className={tagged ? 'font-semibold text-green-300' : 'text-zinc-200'}>
                    {skill.name}
                    {tagged && <span className="ml-1 text-xs text-zinc-500">(tag)</span>}
                  </span>
                  <span className="font-bold text-zinc-100">{sheet.skills[skill.name]}</span>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section>
        <h3 className={headingVariants.section}>{sheet.perks.length > 1 ? 'Perks' : 'Perk'}</h3>
        {sheet.perks.length === 0 && <p className="text-sm text-zinc-500">No perk chosen.</p>}
        {sheet.perks.map((perk) => (
          <div key={perk.id}>
            <p className="font-semibold text-zinc-100">{perk.name}</p>
            {perk.notes && (
              <p className="text-sm whitespace-pre-line text-zinc-400">{perk.notes}</p>
            )}
          </div>
        ))}
      </section>
    </div>
  )
}
