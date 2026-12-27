'use client'

import { useState } from 'react'
import { buttonVariants, sheetVariants } from '@/components/ui/variant-styles'
import type { LocationName } from '@/domain/rules/reference-data'
import type { ArmorTemplate } from '@/domain/schema/catalog.schema'
import type { Armor } from '@/domain/schema/sheet.schema'
import { ArmorDialog } from './armor-dialog'
import { EquipToggle } from './equip-toggle'

// Which dialog is open: { } to add a piece, { armor } to edit one, or none.
type Editing = { armor?: Armor } | null

type ArmorTableProps = {
  characterId: string
  armor: Armor[]
  // What this character calls each hit location (Optics on a Mister Handy).
  locationNames: Record<LocationName, string>
  // The group's shared armor, for the Add dialog.
  suggestions: ArmorTemplate[]
}

// Every piece of armor the character has, worn or packed. Click a name to
// edit or delete it; the Worn checkbox puts it on or takes it off. Only worn
// pieces add to the DR in the Health panel.
export function ArmorTable({ characterId, armor, locationNames, suggestions }: ArmorTableProps) {
  const [editing, setEditing] = useState<Editing>(null)

  return (
    <div className="space-y-2">
      <table className="w-full text-sm">
        <thead className={sheetVariants.tableHead}>
          <tr>
            <th className="px-2 py-1">Armor</th>
            <th className="px-1 py-1 text-center">
              <abbr title="Physical DR" className="no-underline">
                Phys.
              </abbr>
            </th>
            <th className="px-1 py-1 text-center">
              <abbr title="Energy DR" className="no-underline">
                En.
              </abbr>
            </th>
            <th className="px-1 py-1 text-center">
              <abbr title="Radiation DR" className="no-underline">
                Rad.
              </abbr>
            </th>
            <th className="px-2 py-1 text-center">Worn</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800 text-zinc-300">
          {armor.length === 0 && (
            <tr>
              <td colSpan={5} className="px-2 py-1 text-zinc-500">
                No armor yet.
              </td>
            </tr>
          )}
          {armor.map((piece) => (
            <tr
              key={piece.id}
              className={`even:bg-zinc-800/40 ${piece.equipped ? '' : 'text-zinc-500'}`}
            >
              <td className="px-2 py-1">
                <button
                  type="button"
                  onClick={() => setEditing({ armor: piece })}
                  className="text-left text-zinc-100 hover:text-green-300"
                >
                  {piece.name}
                </button>
                <p className="text-xs text-zinc-500">
                  {piece.location === 'All' ? 'All' : locationNames[piece.location]}
                </p>
              </td>
              <td className="px-1 py-1 text-center">{piece.physicalDR}</td>
              <td className="px-1 py-1 text-center">{piece.energyDR}</td>
              <td className="px-1 py-1 text-center">{piece.radiationDR}</td>
              <td className="px-2 py-1">
                <EquipToggle characterId={characterId} piece={piece} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button type="button" onClick={() => setEditing({})} className={buttonVariants.compact}>
        + Add armor
      </button>
      {editing && (
        <ArmorDialog
          characterId={characterId}
          armor={editing.armor}
          locationNames={locationNames}
          suggestions={suggestions}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
