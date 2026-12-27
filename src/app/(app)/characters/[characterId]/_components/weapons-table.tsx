'use client'

import { useState } from 'react'
import { buttonVariants, sheetVariants } from '@/components/ui/variant-styles'
import { SKILLS } from '@/domain/rules/reference-data'
import type { WeaponTemplate } from '@/domain/schema/catalog.schema'
import type { CharacterSheet, Weapon } from '@/domain/schema/sheet.schema'
import { WeaponDialog } from './weapon-dialog'

type WeaponsTableProps = Pick<CharacterSheet, 'weapons' | 'special' | 'skills' | 'tags'> & {
  characterId: string
  // The group's shared weapons, for the Add dialog.
  suggestions: WeaponTemplate[]
}

// Which dialog is open: { } to add a weapon, { weapon } to edit one, or none.
type Editing = { weapon?: Weapon } | null

const CELL = 'px-2 py-1 whitespace-nowrap'

// The weapons table from the paper sheet. TN and Tag come from the weapon's
// skill. It's wide, so it scrolls sideways inside its panel. Click a name to
// edit or delete the weapon.
export function WeaponsTable({
  characterId,
  weapons,
  special,
  skills,
  tags,
  suggestions,
}: WeaponsTableProps) {
  const [editing, setEditing] = useState<Editing>(null)

  return (
    <div className="space-y-2">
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
                  <td className={CELL}>
                    <button
                      type="button"
                      onClick={() => setEditing({ weapon })}
                      className="text-left font-semibold text-zinc-100 hover:text-green-300"
                    >
                      {weapon.name}
                    </button>
                  </td>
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

      <button type="button" onClick={() => setEditing({})} className={buttonVariants.compact}>
        + Add weapon
      </button>
      {editing && (
        <WeaponDialog
          characterId={characterId}
          weapon={editing.weapon}
          suggestions={suggestions}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
