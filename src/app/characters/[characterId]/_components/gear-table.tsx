import { sheetVariants } from '@/components/ui/variant-styles'
import type { Item } from '@/domain/schema/sheet.schema'

type GearTableProps = {
  items: Item[]
  // Everything carried (weapons, armor and items) and the most the character
  // can carry, for the totals at the bottom like the paper sheet.
  carried: number
  max: number
}

// The gear table from the paper sheet: each item and its weight, then the
// current and maximum carry weight.
export function GearTable({ items, carried, max }: GearTableProps) {
  return (
    <table className="w-full text-sm">
      <thead className={sheetVariants.tableHead}>
        <tr>
          <th className="px-2 py-1">Item</th>
          <th className="px-2 py-1 text-right">Lbs.</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-zinc-800 text-zinc-300">
        {items.length === 0 && (
          <tr>
            <td colSpan={2} className="px-2 py-1 text-zinc-500">
              No gear yet.
            </td>
          </tr>
        )}
        {items.map((item) => (
          <tr key={item.id} className="even:bg-zinc-800/40">
            <td className="px-2 py-1 text-zinc-100">
              {item.name}
              {item.quantity > 1 && <span className="ml-1 text-zinc-500">x{item.quantity}</span>}
            </td>
            <td className="px-2 py-1 text-right">{item.weight * item.quantity}</td>
          </tr>
        ))}
      </tbody>
      <tfoot className="border-t border-zinc-700 text-xs font-semibold tracking-wide uppercase">
        <tr>
          <th scope="row" className="px-2 py-1 text-left text-zinc-400">
            Current carry weight
          </th>
          <td
            className={`px-2 py-1 text-right ${carried > max ? 'text-red-400' : 'text-zinc-100'}`}
          >
            {carried}
          </td>
        </tr>
        <tr>
          <th scope="row" className="px-2 py-1 text-left text-zinc-400">
            Maximum carry weight
          </th>
          <td className="px-2 py-1 text-right text-zinc-100">{max}</td>
        </tr>
      </tfoot>
    </table>
  )
}
