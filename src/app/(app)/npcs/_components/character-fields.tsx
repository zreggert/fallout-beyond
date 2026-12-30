'use client'

import { npcBudgets } from '@/domain/rules/npc-stats'
import { SKILLS, SPECIAL_KEYS, type SkillName } from '@/domain/rules/reference-data'
import type { NpcCharacter } from '@/domain/schema/npc.schema'
import { FormSection } from './form-section'
import { IntInput } from './int-input'
import { NpcBudgets } from './npc-budgets'

type CharacterFieldsProps = {
  character: NpcCharacter
  onChange: (character: NpcCharacter) => void
}

// S.P.E.C.I.A.L., and every skill with its rank and tag box. The running totals
// show the book's suggestion for the type and level.
export function CharacterFields({ character, onChange }: CharacterFieldsProps) {
  const { special, skills, tags } = character

  // A rank of 0 is left out of the stat block, as the book only lists the
  // skills an NPC has.
  function setRank(skill: SkillName, rank: number) {
    const next = { ...skills }
    if (rank === 0) delete next[skill]
    else next[skill] = rank
    onChange({ ...character, skills: next })
  }

  function toggleTag(skill: SkillName) {
    onChange({
      ...character,
      tags: tags.includes(skill) ? tags.filter((tag) => tag !== skill) : [...tags, skill],
    })
  }

  return (
    <FormSection title="S.P.E.C.I.A.L. and skills">
      <NpcBudgets budgets={npcBudgets(character)} />

      <div className="flex flex-wrap gap-4">
        {SPECIAL_KEYS.map((key) => (
          <IntInput
            key={key}
            compact
            label={key}
            value={special[key]}
            onChange={(value) => onChange({ ...character, special: { ...special, [key]: value } })}
          />
        ))}
      </div>

      <table className="w-full text-sm">
        <thead className="text-left text-xs text-zinc-400">
          <tr>
            <th className="py-1 font-normal">Skill</th>
            <th className="py-1 text-center font-normal">Tag</th>
            <th className="py-1 font-normal">Rank</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800">
          {SKILLS.map(({ name, attr }) => (
            <tr key={name}>
              <td className="py-1 text-zinc-200">
                {name} <span className="text-xs text-zinc-500">{attr}</span>
              </td>
              <td className="py-1 text-center">
                <input
                  type="checkbox"
                  checked={tags.includes(name)}
                  onChange={() => toggleTag(name)}
                  aria-label={`Tag ${name}`}
                  className="h-4 w-4 accent-green-600"
                />
              </td>
              <td className="py-1">
                <IntInput
                  compact
                  hideLabel
                  label={`${name} rank`}
                  value={skills[name] ?? 0}
                  onChange={(rank) => setRank(name, rank)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </FormSection>
  )
}
