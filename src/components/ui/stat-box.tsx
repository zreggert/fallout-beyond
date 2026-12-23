// A small labelled number, for S.P.E.C.I.A.L. and dervied stats.
// Use inside a <dl> (description list).
export function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded border border-zinc-800 p-2 text-center">
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className="font-bold text-zinc-100">{value}</dd>
    </div>
  )
}
