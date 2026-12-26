import { sheetVariants } from '@/components/ui/variant-styles'
import { SKILLS } from '@/domain/rules/reference-data'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'

type WeaponsTableProps = Pick<CharacterSheet, 'weapons' | 'special' | 'skills' | 'tags'>

const CELL = 'px-2 py-1 whitespace-nowrap'

// The weapons table from the paper sheet. TN and Tag come from the weapon's
// skill. It's wide, so it scrolls sideways inside its panel.
export function WeaponsTable({ weapons, special, skills, tags }: WeaponsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead className={sheetVariants.tableHead}>
          <tr>
            <th className={CELL}>Name</th>
            <th className={CELL}>Skill</th>
            <th className={`${CELL} text-center`}>TN</th>
            <th className={`${CELL} text-center`}>Tag</th>
            <th className={`${CELL} text-center`}>Damage</th>
            <th className={CELL}>Effects</th>
            <th className={CELL}>Type</th>
            <th className={`${CELL} text-center`}>Rate</th>
            <th className={CELL}>Range</th>
            <th className={CELL}>Qualities</th>
            <th className={CELL}>Ammo</th>
            <th className={`${CELL} text-right`}>Weight</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800 text-zinc-300">
          {weapons.length === 0 && (
            <tr>
              <td colSpan={12} className="px-2 py-1 text-sm text-zinc-500">
                No weapons yet.
              </td>
            </tr>
          )}
          {weapons.map((weapon) => {
            const skill = SKILLS.find((s) => s.name === weapon.skill)
            const tagged = weapon.skill !== null && tags.includes(weapon.skill)

            return (
              <tr key={weapon.id} className="even:bg-zinc-800/40">
                <td className={`${CELL} font-semibold text-zinc-100`}>{weapon.name}</td>
                <td className={CELL}>{weapon.skill ?? '-'}</td>
                <td className={`${CELL} text-center font-semibold text-zinc-100`}>
                  {skill ? special[skill.attr] + skills[skill.name] : '-'}
                </td>
                <td className={`${CELL} text-center`}>{tagged ? 'Yes' : ''}</td>
                <td className={`${CELL} text-center`}>{weapon.damage} CD</td>
                <td className={CELL}>{weapon.effects}</td>
                <td className={CELL}>{weapon.damageType}</td>
                <td className={`${CELL} text-center`}>{weapon.fireRate}</td>
                <td className={CELL}>{weapon.range ?? '-'}</td>
                <td className={CELL}>{weapon.qualities}</td>
                <td className={CELL}>{weapon.ammo}</td>
                <td className={`${CELL} text-right`}>{weapon.weight}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
