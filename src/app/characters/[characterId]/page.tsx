import Link from 'next/link'
import { redirect } from 'next/navigation'
import { isOriginId } from '@/domain/rules/character-creation'
import { maxHP } from '@/domain/rules/derived-stats'
import { SKILLS, getOrigin } from '@/domain/rules/reference-data'
import { getMyCharacter } from '@/services/character-service'
import { NotesEditor } from '../_components/notes-editor'
import { CombatStats } from './_components/combat-stats'
import { SheetHeader } from './_components/sheet-header'
import { SheetPanel } from './_components/sheet-panel'
import { type SheetTab, SheetTabs } from './_components/sheet-tabs'
import { SpecialRow } from './_components/special-row'
import { StatusStrip } from './_components/status-strip'

export default async function CharacterSheetPage(props: PageProps<'/characters/[characterId]'>) {
  const { characterId } = await props.params
  const character = await getMyCharacter(characterId)

  // Drafts belong in the wizard until they're finished.
  if (!character.creationComplete) redirect(`/characters/${characterId}/create`)

  const { sheet } = character
  const originName = isOriginId(character.origin) ? getOrigin(character.origin).name : 'No origin'

  const tabs: SheetTab[] = [
    {
      id: 'stats',
      label: 'S.P.E.C.I.A.L. & Stats',
      content: (
        <>
          <SheetPanel
            title="S.P.E.C.I.A.L."
            color="teal"
            className="lg:col-span-2 lg:col-start-1 lg:row-start-1"
          >
            <SpecialRow special={sheet.special} />
          </SheetPanel>
          <SheetPanel title="Combat" color="green" className="lg:col-start-2 lg:row-start-2">
            <CombatStats special={sheet.special} />
          </SheetPanel>
        </>
      ),
    },
    {
      id: 'skills',
      label: 'Skills & Perks',
      content: (
        <>
          <SheetPanel title="Skills" color="orange" className="lg:col-start-1 lg:row-start-2">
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
          </SheetPanel>
          <SheetPanel
            title="Perks & Traits"
            color="sky"
            className="lg:col-start-4 lg:row-span-3 lg:row-start-1"
          >
            {sheet.perks.length === 0 ? (
              <p className="text-sm text-zinc-500">No perks yet.</p>
            ) : (
              <ul className="space-y-3">
                {sheet.perks.map((perk) => (
                  <li key={perk.id}>
                    <p className="font-semibold text-zinc-100">
                      {perk.name}
                      <span className="ml-2 text-xs font-normal text-zinc-500">
                        Rank {perk.rank}
                      </span>
                    </p>
                    {perk.notes && (
                      <p className="text-sm whitespace-pre-line text-zinc-400">{perk.notes}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </SheetPanel>
        </>
      ),
    },
    {
      id: 'gear',
      label: 'Gear',
      content: (
        <>
          <SheetPanel
            title="Weapons"
            color="orange"
            className="lg:col-span-2 lg:col-start-1 lg:row-start-3"
          >
            <p className="text-sm text-zinc-500">No weapons yet.</p>
          </SheetPanel>
          <SheetPanel title="Ammo" color="orange" className="lg:col-start-3 lg:row-start-1">
            <p className="text-sm text-zinc-500">No ammo yet.</p>
          </SheetPanel>
          <SheetPanel
            title="Gear"
            color="green"
            className="lg:col-start-3 lg:row-span-2 lg:row-start-2"
          >
            <p className="text-sm text-zinc-500">No gear yet.</p>
          </SheetPanel>
        </>
      ),
    },
    {
      id: 'notes',
      label: 'Notes',
      content: (
        <SheetPanel title="Notes" color="stone" className="lg:col-span-full lg:row-start-4">
          <NotesEditor characterId={character.id} notes={sheet.notes} />
        </SheetPanel>
      ),
    },
  ]

  return (
    <main className="min-h-screen bg-zinc-950 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="space-y-2">
          <Link href="/characters" className="text-sm text-zinc-400 hover:text-green-300">
            ← My characters
          </Link>
          <SheetHeader
            characterId={character.id}
            name={character.name}
            originName={originName}
            level={character.level}
            xp={character.xp}
          />
        </div>

        <StatusStrip
          characterId={character.id}
          hpCurrent={sheet.hpCurrent}
          maxHp={maxHP(sheet.special, character.level)}
          luckCurrent={sheet.luckCurrent}
          maxLuck={sheet.special.LCK}
          rads={sheet.rads}
          caps={sheet.caps}
        />
        <SheetTabs tabs={tabs} />
      </div>
    </main>
  )
}
