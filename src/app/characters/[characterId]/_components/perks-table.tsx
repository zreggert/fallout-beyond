import { sheetVariants } from '@/components/ui/variant-styles'
import type { Trait } from '@/domain/rules/traits'
import type { CharacterSheet, Perk } from '@/domain/schema/sheet.schema'

type PerksTableProps = {
  perks: Perk[]
  // The character's traits, shown first, with Gifted's attributes and Mister
  // Handy's arm attachments.
  traits: Trait[]
  traitChoices: CharacterSheet['traitChoices']
  armAttachments: CharacterSheet['armAttachments']
}

// Perks & Traits from the paper sheet: name, rank, and what it does. Traits
// have no rank, so theirs shows a dash.
export function PerksTable({ perks, traits, traitChoices, armAttachments }: PerksTableProps) {
  if (perks.length === 0 && traits.length === 0) {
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
        {traits.map((trait) => {
          const attributes = traitChoices.find((choice) => choice.id === trait.id)?.attributes
          return (
            <tr key={trait.id}>
              <td className="px-2 py-1 font-semibold text-zinc-100">
                {trait.name}
                <span className="block text-[10px] font-normal text-zinc-500 uppercase">Trait</span>
              </td>
              <td className="px-1 py-1 text-center text-zinc-500">-</td>
              <td className="px-2 py-1 text-zinc-400">
                {trait.summary}
                {attributes && attributes.length > 0 && (
                  <span className="mt-1 block text-zinc-300">Raised: {attributes.join(', ')}</span>
                )}
                {'armAttachments' in trait.effects && armAttachments.length > 0 && (
                  <span className="mt-1 block text-zinc-300">
                    Arm attachments: {armAttachments.join(', ')}
                  </span>
                )}
              </td>
            </tr>
          )
        })}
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
