'use client'

import { useState } from 'react'
import { buttonVariants, sheetVariants } from '@/components/ui/variant-styles'
import type { ItemTemplate } from '@/domain/schema/catalog.schema'
import type { Item } from '@/domain/schema/sheet.schema'
import { GearDialog } from './gear-dialog'
import { OneStepTracker } from './one-step-tracker'

type GearTableProps = {
  characterId: string
  items: Item[]
  // The group's shared gear, for the Add dialog.
  suggestions: ItemTemplate[]
  // Everything carried (weapons, armor and items) and the most the character
  // can carry, for the totals at the bottom like the paper sheet.
  carried: number
  max: number
}

// Which dialog is open: { } to add an item, { item } to edit one, or none.
type Editing = { item?: Item } | null

// The gear table from the paper sheet: each item, its notes, how many, and their weight,
// then the current and maximum carry weight. Click an item to edit or delete
// it; -/+ uses one up or picks one up.
export function GearTable({ characterId, items, suggestions, carried, max }: GearTableProps) {
  const [editing, setEditing] = useState<Editing>(null)

  return (
    <div className="space-y-2">
      <table className="w-full text-sm">
        <thead className={sheetVariants.tableHead}>
          <tr>
            <th className="px-2 py-1">Item</th>
            <th className="px-2 py-1">Notes</th>
            <th className="px-2 py-1 text-center">Qty</th>
            <th className="px-2 py-1 text-right">Lbs.</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800 text-zinc-300">
          {items.length === 0 && (
            <tr>
              <td colSpan={4} className="px-2 py-1 text-zinc-500">
                No gear yet.
              </td>
            </tr>
          )}
          {items.map((item) => (
            <tr key={item.id} className="even:bg-zinc-800/40">
              <td className="px-2 py-1">
                <button
                  type="button"
                  onClick={() => setEditing({ item })}
                  className="cursor-pointer text-left text-zinc-100 hover:text-green-300"
                >
                  {item.name}
                </button>
              </td>
              <td className="px-2 py-1 text-zinc-400">{item.notes}</td>
              <td className="px-2 py-1">
                <div className="flex justify-center">
                  <OneStepTracker
                    characterId={characterId}
                    label={item.name}
                    value={item.quantity}
                    target={{ type: 'adjustQuantity', list: 'items', id: item.id }}
                  />
                </div>
              </td>
              <td className="px-2 py-1 text-right">
                {Math.round(item.weight * item.quantity * 10) / 10}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t border-zinc-700 text-xs font-semibold tracking-wide uppercase">
          <tr>
            <th scope="row" colSpan={2} className="px-2 py-1 text-left text-zinc-400">
              Current carry weight
            </th>
            <td
              className={`px-2 py-1 text-right ${carried > max ? 'text-red-400' : 'text-zinc-100'}`}
            >
              {carried}
            </td>
          </tr>
          <tr>
            <th scope="row" colSpan={2} className="px-2 py-1 text-left text-zinc-400">
              Maximum carry weight
            </th>
            <td className="px-2 py-1 text-right text-zinc-100">{max}</td>
          </tr>
        </tfoot>
      </table>

      <button type="button" onClick={() => setEditing({})} className={buttonVariants.compact}>
        + Add gear
      </button>
      {editing && (
        <GearDialog
          characterId={characterId}
          item={editing.item}
          suggestions={suggestions}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
