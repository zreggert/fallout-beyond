import type { ReactNode } from 'react'
import { StatBox } from '@/components/ui/stat-box'
import { sheetVariants } from '@/components/ui/variant-styles'
import { DAMAGE_TYPES, SKILL_NAMES, SPECIAL_KEYS } from '@/domain/rules/reference-data'
import type {
  CharacterAttack,
  Creature,
  CreatureAttack,
  NamedText,
  Npc,
  NpcCharacter,
} from '@/domain/schema/npc.schema'
import { attackLine, npcTypeLine, resistanceText } from './npc-labels'

// An NPC's stat block, read-only, laid out like the book's entries. The page
// shows the name above it. Used for the GM's own NPCs, bestiary entries, and campaign
// NPCs.
export function StatBlock({ npc }: { npc: Npc }) {
  return (
    <div className="space-y-4">
      <div className="text-sm">
        <p className="text-zinc-300">
          {npcTypeLine(npc)} · {npc.xp} XP
        </p>
        {npc.keywords.length > 0 && <p className="text-zinc-500">{npc.keywords.join(', ')}</p>}
      </div>

      {npc.description && (
        <p className="text-sm whitespace-pre-line text-zinc-300">{npc.description}</p>
      )}

      {npc.kind === 'creature' ? (
        <CreatureStats creature={npc} />
      ) : (
        <CharacterStats character={npc} />
      )}

      <Section title="Damage resistance">
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {DAMAGE_TYPES.map((type) => (
            <StatBox key={type} label={type} value={resistanceText(npc.resistances[type])} />
          ))}
        </dl>
      </Section>

      <Section title="Attacks">
        <Attacks attacks={npc.attacks} />
      </Section>

      {npc.abilities.length > 0 && (
        <Section title="Special abilities">
          <NamedTextList items={npc.abilities} />
        </Section>
      )}

      {npc.inventory.length > 0 && (
        <Section title="Inventory">
          <NamedTextList items={npc.inventory} />
        </Section>
      )}

      {npc.notes && (
        <Section title="GM notes">
          <p className="text-sm whitespace-pre-line text-zinc-300">{npc.notes}</p>
        </Section>
      )}
    </div>
  )
}

// A labelled box, like the panels on the character sheet.
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className={sheetVariants.label}>{title}</h2>
      <div className={`p-3 ${sheetVariants.box}`}>{children}</div>
    </section>
  )
}

// Body, Mind, the three creature skills, and the numbers worked out from them.
// A creature without a Guns skill shows the book's dash.
function CreatureStats({ creature }: { creature: Creature }) {
  return (
    <Section title="Attributes and skills">
      <dl className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        <StatBox label="Body" value={creature.body} />
        <StatBox label="Mind" value={creature.mind} />
        <StatBox label="Melee" value={creature.skills.melee} />
        <StatBox label="Guns" value={creature.skills.guns ?? '–'} />
        <StatBox label="Other" value={creature.skills.other} />
      </dl>
      <dl className="mt-2 grid grid-cols-3 gap-2">
        <StatBox label="HP" value={creature.hp} />
        <StatBox label="Initiative" value={creature.initiative} />
        <StatBox label="Defense" value={creature.defense} />
      </dl>
    </Section>
  )
}

// S.P.E.C.I.A.L., the skills the character has (tag skills marked), and the
// numbers worked out from them.
function CharacterStats({ character }: { character: NpcCharacter }) {
  const skills = SKILL_NAMES.filter(
    (skill) => (character.skills[skill] ?? 0) > 0 || character.tags.includes(skill),
  )

  return (
    <>
      <Section title="S.P.E.C.I.A.L.">
        <dl className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {SPECIAL_KEYS.map((key) => (
            <StatBox key={key} label={key} value={character.special[key]} />
          ))}
        </dl>
        <dl className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
          <StatBox label="HP" value={character.hp} />
          <StatBox label="Initiative" value={character.initiative} />
          <StatBox label="Defense" value={character.defense} />
          <StatBox label="Carry weight" value={`${character.carryWeight} lbs`} />
          <StatBox label="Melee bonus" value={`+${character.meleeBonus} CD`} />
          <StatBox label="Luck points" value={character.luckPoints ?? '–'} />
        </dl>
      </Section>

      <Section title="Skills">
        {skills.length === 0 ? (
          <p className="text-sm text-zinc-500">No skills.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-3">
            {skills.map((skill) => (
              <li key={skill} className="flex justify-between gap-2 text-zinc-300">
                <span>
                  {skill}
                  {character.tags.includes(skill) && (
                    <span className="ml-1 text-xs text-green-400">Tag</span>
                  )}
                </span>
                <span className="font-semibold text-zinc-100">{character.skills[skill] ?? 0}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  )
}

function Attacks({ attacks }: { attacks: (CreatureAttack | CharacterAttack)[] }) {
  if (attacks.length === 0) return <p className="text-sm text-zinc-500">No attacks.</p>

  return (
    <ul className="space-y-2 text-sm">
      {attacks.map((attack, index) => {
        const extras = [
          attack.effects,
          attack.qualities,
          attack.range && `Range ${attack.range}`,
          attack.fireRate !== null && `Fire rate ${attack.fireRate}`,
        ].filter(Boolean)

        return (
          // Attacks have no id, and the list only changes when the GM edits it.
          <li key={index} className="text-zinc-300">
            <span className="font-semibold text-zinc-100 uppercase">{attack.name}:</span>{' '}
            {attackLine(attack)}
            {extras.length > 0 && `, ${extras.join(', ')}`}
          </li>
        )
      })}
    </ul>
  )
}

// Special abilities and inventory: a name, and text that may be empty.
function NamedTextList({ items }: { items: NamedText[] }) {
  return (
    <ul className="space-y-2 text-sm">
      {items.map((item, index) => (
        <li key={index} className="text-zinc-300">
          <span className="font-semibold text-zinc-100 uppercase">{item.name}</span>
          {item.text && <>: {item.text}</>}
        </li>
      ))}
    </ul>
  )
}
