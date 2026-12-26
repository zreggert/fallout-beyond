import { sheetVariants } from '@/components/ui/variant-styles'
import type { Ammo } from '@/domain/schema/sheet.schema'

// The ammo table from the paper sheet: caliber and how many rounds.
export function AmmoTable({ ammo }: { ammo: Ammo[] }) {
  return (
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
            <td className="px-2 py-1 text-zinc-100">{round.caliber}</td>
            <td className="px-2 py-1 text-right">{round.quantity}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
