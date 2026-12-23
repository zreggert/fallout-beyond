import { headingVariants } from '@/components/ui/variant-styles'
import {
  CREATION_STEPS,
  isOriginId,
  validateCreation,
  type CreationDraft,
} from '@/domain/rules/character-creation'
import { SKILLS, getOrigin } from '@/domain/rules/reference-data'
import { DerivedStatsGrid, SpecialGrid } from './stat-grids'

type ReviewStepProps = {
  draft: CreationDraft
  onGoTo: (step: number) => void
}

export function ReviewStep({ draft, onGoTo }: ReviewStepProps) {
  const { name, origin, sheet } = draft
  const problem = validateCreation(draft)
  const skillsWithRanks = SKILLS.filter((skill) => sheet.skills[skill.name] > 0)
  const perk = sheet.perks[0]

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

      <section>
        <h3 className={headingVariants.section}>S.P.E.C.I.A.L.</h3>
        <SpecialGrid special={sheet.special} />
      </section>

      <section>
        <h3 className={headingVariants.section}>Derived stats</h3>
        <DerivedStatsGrid special={sheet.special} level={1} />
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
        <h3 className={headingVariants.section}>Perk</h3>
        {perk ? (
          <>
            <p className="font-semibold text-zinc-100">{perk.name}</p>
            {perk.notes && (
              <p className="text-sm whitespace-pre-line text-zinc-400">{perk.notes}</p>
            )}
          </>
        ) : (
          <p className="text-sm text-zinc-500">No perk chosen.</p>
        )}
      </section>
    </div>
  )
}
