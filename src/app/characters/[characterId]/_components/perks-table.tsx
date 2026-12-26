import { sheetVariants } from '@/components/ui/variant-styles'
import type { Perk } from '@/domain/schema/sheet.schema'

type PerksTableProps = {
  perks: Perk[]
  // The origin trait's text, if the sheet has one. Shown as the first row.
  trait: string
}

// Perks & Traits from the paper sheet: name, rank, and what it does.
export function PerksTable({ perks, trait }: PerksTableProps) {
  if (perks.length === 0 && !trait) {
    return <p className="text-sm text-zinc-500">No perks yet.</p>
  }

  return (
    <table className="w-full text-sm">
      <thead className={sheetVariants.tableHead}>
        <tr>
          <th className="px-2 py-1">Name</th>
          <th className="px-1 py-1 text-center">Rank</th>
          <th className="px-2 py-1">Effect</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-zinc-800 align-top">
        {trait && (
          <tr>
            <td className="px-2 py-1 font-semibold text-zinc-100">Trait</td>
            <td className="px-1 py-1 text-center text-zinc-500">-</td>
            <td className="px-2 py-1 whitespace-pre-line text-zinc-400">{trait}</td>
          </tr>
        )}
        {perks.map((perk) => (
          <tr key={perk.id} className="even:bg-zinc-800/40">
            <td className="px-2 py-1 font-semibold text-zinc-100">{perk.name}</td>
            <td className="px-1 py-1 text-center text-zinc-300">{perk.rank}</td>
            <td className="px-2 py-1 whitespace-pre-line text-zinc-400">{perk.notes}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
