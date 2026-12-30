// Where a stat block differs from the book's guidelines (from npcWarnings).
// Only a reminder: book entries and homebrew NPCs often differ on purpose.
export function NpcWarnings({ warnings }: { warnings: string[] }) {
  if (warnings.length === 0) return null

  return (
    <div className="rounded-lg border border-amber-800 bg-amber-950/30 p-4 text-sm">
      <p className="mb-1 font-semibold text-amber-300">Differs from the book&apos;s guidelines</p>
      <ul className="list-disc space-y-0.5 pl-5 text-amber-200">
        {warnings.map((warning) => (
          <li key={warning}>{warning}</li>
        ))}
      </ul>
    </div>
  )
}
