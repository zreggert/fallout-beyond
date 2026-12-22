import { OriginPicker } from '@/app/characters/_components/origin-picker'

type OriginStepProps = {
  name: string
  origin: string | null
  savedOrigin: string | null
  onChange: (changes: { name?: string; origin?: string }) => void
}

export function OriginStep({ name, origin, savedOrigin, onChange }: OriginStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-semibold text-green-300">
          Name
        </label>
        <input
          id="name"
          value={name}
          onChange={(event) => onChange({ name: event.target.value })}
          maxLength={100}
          autoComplete="off"
          className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100 focus:border-green-600 focus:outline-none"
        />
      </div>

      <OriginPicker value={origin} onChange={(id) => onChange({ origin: id })} />
      {origin !== savedOrigin && (
        <p className="text-sm text-amber-300">
          Changing your origin resets your S.P.E.C.I.A.L choices
        </p>
      )}
    </div>
  )
}
