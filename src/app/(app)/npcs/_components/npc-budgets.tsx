import type { NpcBudget } from '@/domain/rules/npc-stats'

// The book's totals for this kind, type and level, and what the NPC has: green
// when they match, amber when they don't. Only a guide; any numbers can be saved.
export function NpcBudgets({ budgets }: { budgets: NpcBudget[] }) {
  return (
    <ul className="flex flex-wrap gap-2 text-xs">
      {budgets.map(({ label, used, expected }) => (
        <li
          key={label}
          className={`rounded border px-2 py-1 ${
            used === expected
              ? 'border-green-800 text-green-300'
              : 'border-amber-700 text-amber-300'
          }`}
        >
          {label}: {used} of {expected}
        </li>
      ))}
    </ul>
  )
}
