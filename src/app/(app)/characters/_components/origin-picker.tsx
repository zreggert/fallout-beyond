import { ORIGINS, type OriginId } from '@/domain/rules/reference-data'

type OriginPickerProps = {
  value: string | null
  onChange: (origin: OriginId) => void
}

// The origin radio cards, shared by the new character form and the wizard.
// The radios are named "origin", so a surrounding <form> submits the choice.
export function OriginPicker({ value, onChange }: OriginPickerProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-green-300">Origin</legend>
      <div className="space-y-2">
        {ORIGINS.map((option) => (
          <label
            key={option.id}
            className={`flex cursor-pointer gap-3 rounded-lg border p-4 ${
              value === option.id
                ? 'border-green-500 bg-green-950/40'
                : 'border-zinc-700 bg-zinc-900 hover:border-green-800'
            }`}
          >
            <input
              type="radio"
              name="origin"
              value={option.id}
              checked={value === option.id}
              onChange={() => onChange(option.id)}
              className="mt-1 accent-green-500"
            />
            <span>
              <span className="block font-semibold text-green-300">{option.name}</span>
              <span className="block text-sm text-zinc-400">{option.summary}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
