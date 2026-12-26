import { sheetVariants } from '@/components/ui/variant-styles'
import { SKILLS, type SkillName } from '@/domain/rules/reference-data'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'

type SkillsTableProps = Pick<CharacterSheet, 'special' | 'skills' | 'tags'> & {
  // Skills the character can't use (Mister Handy without the Pincer).
  blockedSkills: SkillName[]
}

// The skills list from the paper sheet: name with its attribute, rank, and the
// target number to roll under (attribute + rank). Tagged skills show in green;
// skills the character can't use are struck through.
export function SkillsTable({ special, skills, tags, blockedSkills }: SkillsTableProps) {
  return (
    <table className="w-full text-sm">
      <thead className={sheetVariants.tableHead}>
        <tr>
          <th className="px-2 py-1">Name</th>
          <th className="px-1 py-1 text-center">Rank</th>
          <th className="px-2 py-1 text-right" title="Target number: attribute + rank">
            TN
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-zinc-800">
        {SKILLS.map((skill) => {
          const tagged = tags.includes(skill.name)
          const rank = skills[skill.name]
          const blocked = blockedSkills.includes(skill.name)

          return (
            <tr key={skill.name} className="even:bg-zinc-800/40">
              <td className="px-2 py-1">
                <span
                  className={
                    blocked
                      ? 'text-zinc-500 line-through'
                      : tagged
                        ? 'font-semibold text-green-300'
                        : 'text-zinc-200'
                  }
                >
                  {skill.name}
                </span>
                {tagged && <span className="sr-only"> (tagged)</span>}
                {blocked && (
                  <span className="sr-only"> (can&apos;t be used without the Pincer)</span>
                )}
                <span className="ml-1 text-[10px] text-zinc-500">[{skill.attr}]</span>
              </td>
              <td className="px-1 py-1 text-center text-zinc-300">{rank}</td>
              <td className="px-2 py-1 text-right font-semibold text-zinc-100">
                {special[skill.attr] + rank}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
