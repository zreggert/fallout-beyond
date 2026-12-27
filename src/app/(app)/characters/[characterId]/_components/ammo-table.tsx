'use client'

import { useState } from 'react'
import { buttonVariants, sheetVariants } from '@/components/ui/variant-styles'
import type { AmmoTemplate } from '@/domain/schema/catalog.schema'
import type { Ammo } from '@/domain/schema/sheet.schema'
import { AmmoDialog } from './ammo-dialog'
import { OneStepTracker } from './one-step-tracker'

type AmmoTableProps = {
  characterId: string
  ammo: Ammo[]
  // The group's shared calibers, for the Add dialog.
  suggestions: AmmoTemplate[]
}

// Which dialog is open: { } to add new ammo, { ammo } to edit one, or none.
type Editing = { ammo?: Ammo } | null

// The ammo table from the paper sheet: caliber and how many rounds. Click a
// caliber to edit or delete it; -/+ spends or picks up one round.
export function AmmoTable({ characterId, ammo, suggestions }: AmmoTableProps) {
  const [editing, setEditing] = useState<Editing>(null)

  return (
    <div className="space-y-2">
      <table className="w-full text-sm">
        <thead className={sheetVariants.tableHead}>
          <tr>
            <th className="px-2 py-1">Caliber</th>
            <th className="px-2 py-1 text-right">Quantity</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800 text-zinc-300">
          {ammo.length === 0 && (
            <tr>
              <td colSpan={2} className="px-2 py-1 text-zinc-500">
                No ammo yet.
              </td>
            </tr>
          )}
          {ammo.map((round) => (
            <tr key={round.id} className="even:bg-zinc-800/40">
              <td className="px-2 py-1">
                <button
                  type="button"
                  onClick={() => setEditing({ ammo: round })}
                  className="text-left text-zinc-100 hover:text-green-300"
                >
                  {round.caliber}
                </button>
              </td>
              <td className="px-2 py-1">
                <div className="flex justify-end">
                  <OneStepTracker
                    characterId={characterId}
                    label={`${round.caliber} ammo`}
                    value={round.quantity}
                    target={{ type: 'adjustQuantity', list: 'ammo', id: round.id }}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button type="button" onClick={() => setEditing({})} className={buttonVariants.compact}>
        + Add ammo
      </button>
      {editing && (
        <AmmoDialog
          characterId={characterId}
          ammo={editing.ammo}
          suggestions={suggestions}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
