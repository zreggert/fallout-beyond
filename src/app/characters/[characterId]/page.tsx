import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'
import { headingVariants } from '@/components/ui/variant-styles'
import { xpForLevel } from '@/domain/rules/advancement'
import { isOriginId } from '@/domain/rules/character-creation'
import { maxHP } from '@/domain/rules/derived-stats'
import { SKILLS, getOrigin } from '@/domain/rules/reference-data'
import { getMyCharacter } from '@/services/character-service'
import { NotesEditor } from '../_components/notes-editor'
import { DerivedStatsGrid, SpecialGrid } from '../_components/stat-grids'
import { StatusTrackers } from '../_components/status-tracker'

export default async function CharacterSheetPage(props: PageProps<'/characters/[characterId]'>) {
  const { characterId } = await props.params
  const character = await getMyCharacter(characterId)

  // Drafts belong in the wizard until they're finished.
  if (!character.creationComplete) redirect(`/characters/${characterId}/create`)

  const { sheet } = character
  const originName = isOriginId(character.origin) ? getOrigin(character.origin).name : 'No origin'
  const nextLevelXp = xpForLevel(character.level + 1)

  return (
    <main className="min-h-screen bg-zinc-950 p-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <Link href="/characters" className="text-sm text-zinc-400 hover:text-green-300">
            ← My characters
          </Link>
          <h1 className={`${headingVariants.page} mt-2`}>{character.name}</h1>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-zinc-400">
              {originName} - Level {character.level}
            </p>
            <p
              className={`text-sm ${character.xp >= nextLevelXp ? 'font-semibold text-green-300' : 'text-zinc-400'}`}
            >
              XP {character.xp} / {nextLevelXp}
            </p>
          </div>
        </div>

        <SheetSection title="Status">
          <StatusTrackers
            characterId={character.id}
            hpCurrent={sheet.hpCurrent}
            maxHp={maxHP(sheet.special, character.level)}
            luckCurrent={sheet.luckCurrent}
            maxLuck={sheet.special.LCK}
            rads={sheet.rads}
            caps={sheet.caps}
            xp={character.xp}
            nextLevelXp={nextLevelXp}
          />
        </SheetSection>
        <SheetSection title="S.P.E.C.I.A.L.">
          <SpecialGrid special={sheet.special} />
        </SheetSection>

        <SheetSection title="Derived Stats">
          <DerivedStatsGrid special={sheet.special} level={character.level} />
        </SheetSection>

        <SheetSection title="Skills">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-zinc-500">
                <th className="pb-2 font-normal">Skill</th>
                <th className="pb-2 font-normal">Attr</th>
                <th className="pb-2 text-right font-normal">Rank</th>
                <th className="pb-2 text-right font-normal" title="Attribute + rank">
                  TN
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {SKILLS.map((skill) => {
                const tagged = sheet.tags.includes(skill.name)
                const rank = sheet.skills[skill.name]

                return (
                  <tr key={skill.name}>
                    <td
                      className={`py-1 ${tagged ? 'font-semibold text-green-300' : 'text-zinc-200'}`}
                    >
                      {skill.name}
                      {tagged && <span className="ml-1 text-xs text-zinc-500">(tag)</span>}
                    </td>
                    <td className="py-1 text-zinc-500">{skill.attr}</td>
                    <td className="py-1 text-right text-zinc-500">{rank}</td>
                    <td className="py-1 text-right text-zinc-500">
                      {sheet.special[skill.attr] + rank}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </SheetSection>
        <SheetSection title="Perks">
          {sheet.perks.length === 0 ? (
            <p className="text-sm text-zinc-500">No perks yet.</p>
          ) : (
            <ul className="space-y-3">
              {sheet.perks.map((perk) => (
                <li key={perk.id}>
                  <p className="font-semibold text-zinc-100">
                    {perk.name}
                    <span className="ml-2 text-xs font-normal text-zinc-500">Rank {perk.rank}</span>
                  </p>
                  {perk.notes && (
                    <p className="text-sm whitespace-pre-line text-zinc-400">{perk.notes}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </SheetSection>
        <SheetSection title="Gear">
          <p className="text-sm text-zinc-500">
            No gear yet. Adding weapons, armor and items comes with sheet editing.
          </p>
        </SheetSection>
        <SheetSection title="Notes">
          <NotesEditor characterId={character.id} notes={sheet.notes} />
        </SheetSection>
      </div>
    </main>
  )
}

// One bordered box on the sheet with a heading. Only this page uses it.
function SheetSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-green-900 bg-zinc-900 p-4">
      <h2 className={headingVariants.section}>{title}</h2>
      {children}
    </section>
  )
}
