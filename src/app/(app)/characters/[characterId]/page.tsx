import Link from 'next/link'
import { redirect } from 'next/navigation'
import { isOriginId, originOrCustom } from '@/domain/rules/character-creation'
import { carryWeight, maxHP, maxLuckPoints } from '@/domain/rules/derived-stats'
import { carriedWeight } from '@/domain/rules/inventory'
import { originCompletionNeeded } from '@/domain/rules/origin-completion'
import { getOrigin } from '@/domain/rules/reference-data'
import { respecProblem } from '@/domain/rules/respec'
import { characterTraits, traitEffects } from '@/domain/rules/traits'
import { getCatalog } from '@/services/catalog-service'
import { getMyCharacter } from '@/services/character-service'
import { AmmoTable } from './_components/ammo-table'
import { ArmorTable } from './_components/armor-table'
import { CombatStats } from './_components/combat-stats'
import { FinishOrigin } from './_components/finish-origin'
import { GearTable } from './_components/gear-table'
import { HealthPanel } from './_components/health-panel'
import { NotesEditor } from './_components/notes-editor'
import { PerksTable } from './_components/perks-table'
import { RespecButton } from './_components/respec-button'
import { SheetHeader } from './_components/sheet-header'
import { SheetColumn, SheetPanel } from './_components/sheet-panel'
import { SheetTabs } from './_components/sheet-tabs'
import { SkillsTable } from './_components/skills-table'
import { SpecialRow } from './_components/special-row'
import { StatusStrip } from './_components/status-strip'
import { WeaponsTable } from './_components/weapons-table'

export default async function CharacterSheetPage(props: PageProps<'/characters/[characterId]'>) {
  const { characterId } = await props.params
  // The shared list is for the Add dialogs' suggestions. It doesn't depend on
  // the character, so both load at once.
  const [character, catalog] = await Promise.all([getMyCharacter(characterId), getCatalog()])

  // Drafts belong in the wizard until they're finished.
  if (!character.creationComplete) redirect(`/characters/${characterId}/create`)

  const { sheet } = character
  const originName = isOriginId(character.origin) ? getOrigin(character.origin).name : 'No origin'
  // What the character's traits change: worked out once here, passed to the panels.
  const origin = originOrCustom(character.origin)
  const traits = traitEffects(origin, sheet)
  // Characters made before origin traits existed may still owe some choices.
  const originNeeds = originCompletionNeeded(origin, sheet)

  return (
    <main className="min-h-screen bg-zinc-950 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Link href="/characters" className="text-sm text-zinc-400 hover:text-green-300">
              ← My characters
            </Link>
            {!respecProblem(character.level) && (
              <RespecButton characterId={character.id} name={character.name} />
            )}
          </div>
          <SheetHeader
            characterId={character.id}
            name={character.name}
            originName={originName}
            level={character.level}
            xp={character.xp}
          />
        </div>

        {originNeeds && (
          <FinishOrigin
            characterId={character.id}
            origin={character.origin}
            level={character.level}
            xp={character.xp}
            sheet={sheet}
            needed={originNeeds}
          />
        )}
        <StatusStrip
          characterId={character.id}
          hpCurrent={sheet.hpCurrent}
          maxHp={maxHP(sheet.special, character.level)}
          luckCurrent={sheet.luckCurrent}
          maxLuck={maxLuckPoints(sheet.special, traits)}
          rads={sheet.rads}
          radsImmune={traits.immunities.includes('Radiation')}
          caps={sheet.caps}
        />
        <SheetTabs>
          <SheetPanel title="S.P.E.C.I.A.L." color="teal" tab="stats" className="lg:col-span-8">
            <SpecialRow special={sheet.special} />
          </SheetPanel>
          <SheetPanel title="Combat" color="green" tab="stats" className="lg:col-span-4">
            <CombatStats special={sheet.special} traits={traits} />
          </SheetPanel>

          <SheetPanel title="Skills" color="orange" tab="skills" className="lg:col-span-5">
            <SkillsTable
              special={sheet.special}
              skills={sheet.skills}
              tags={sheet.tags}
              blockedSkills={traits.blockedSkills}
            />
          </SheetPanel>
          <SheetColumn className="lg:col-span-7">
            <SheetPanel title="Perks & Traits" color="sky" tab="skills" className="flex-1">
              <PerksTable
                perks={sheet.perks}
                traits={characterTraits(origin, sheet)}
                traitChoices={sheet.traitChoices}
                armAttachments={sheet.armAttachments}
              />
            </SheetPanel>
            <SheetPanel title="Health" color="rose" tab="stats">
              <HealthPanel
                characterId={character.id}
                sheet={sheet}
                level={character.level}
                traits={traits}
              />
            </SheetPanel>
          </SheetColumn>

          <SheetPanel title="Ammo" color="orange" tab="gear" className="lg:col-span-5">
            <AmmoTable characterId={character.id} ammo={sheet.ammo} suggestions={catalog.ammo} />
          </SheetPanel>
          <SheetPanel title="Armor" color="teal" tab="gear" className="lg:col-span-7">
            <ArmorTable
              characterId={character.id}
              armor={sheet.armor}
              locationNames={traits.locationNames}
              suggestions={catalog.armor}
            />
          </SheetPanel>

          <SheetPanel title="Weapons" color="orange" tab="gear" className="lg:col-span-full">
            <WeaponsTable
              characterId={character.id}
              weapons={sheet.weapons}
              special={sheet.special}
              skills={sheet.skills}
              tags={sheet.tags}
              suggestions={catalog.weapons}
            />
          </SheetPanel>

          <SheetPanel title="Gear" color="green" tab="gear" className="lg:col-span-full">
            <GearTable
              characterId={character.id}
              items={sheet.items}
              suggestions={catalog.items}
              carried={carriedWeight(sheet)}
              max={carryWeight(sheet.special, traits)}
            />
          </SheetPanel>

          <SheetPanel title="Notes" color="stone" tab="notes" className="lg:col-span-full">
            <NotesEditor characterId={character.id} notes={sheet.notes} />
          </SheetPanel>
        </SheetTabs>
      </div>
    </main>
  )
}
