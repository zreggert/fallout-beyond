import { useId } from 'react'
import { fieldVariants } from './variant-styles'

// Labelled form fields for the sheet editors. Each one is controlled: the
// caller keeps the value in state and gets every change through onChange.

type TextFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  maxLength?: number
  required?: boolean
  // Values the browser offers as you type. The player can still type anything.
  suggestions?: string[]
}

export function TextField({
  label,
  value,
  onChange,
  maxLength,
  required,
  suggestions,
}: TextFieldProps) {
  const id = useId()
  const listId = useId()

  return (
    <div>
      <label htmlFor={id} className={fieldVariants.label}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={maxLength}
        required={required}
        list={suggestions ? listId : undefined}
        autoComplete={suggestions ? 'off' : undefined}
        className={fieldVariants.input}
      />
      {suggestions && (
        <datalist id={listId}>
          {suggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
      )}
    </div>
  )
}

type TextAreaFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  maxLength?: number
  rows?: number
}

// Several lines of text, like a description or notes.
export function TextAreaField({ label, value, onChange, maxLength, rows = 3 }: TextAreaFieldProps) {
  const id = useId()

  return (
    <div>
      <label htmlFor={id} className={fieldVariants.label}>
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={maxLength}
        rows={rows}
        className={fieldVariants.input}
      />
    </div>
  )
}

type NumberFieldProps = {
  label: string
  // Text, so the box can be empty while typing. The caller turns it into a
  // number when saving.
  value: string
  onChange: (value: string) => void
  min?: number
  // 'any' allows decimals, like 0.5 lbs. Leave it out for whole numbers.
  step?: number | 'any'
}

export function NumberField({ label, value, onChange, min = 0, step }: NumberFieldProps) {
  const id = useId()

  return (
    <div>
      <label htmlFor={id} className={fieldVariants.label}>
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode={step === 'any' ? 'decimal' : 'numeric'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        min={min}
        step={step}
        className={fieldVariants.input}
      />
    </div>
  )
}

type SelectFieldProps<T extends string> = {
  label: string
  value: T | ''
  onChange: (value: T | '') => void
  options: readonly T[]
  // When set, adds a first option with this text and the value '', for
  // fields that can be left empty, like a weapon with no skill.
  emptyLabel?: string
  // Text to show instead of an option's value, like "Optics" for Head.
  labels?: Partial<Record<T, string>>
}

export function SelectField<T extends string>({
  label,
  value,
  onChange,
  options,
  emptyLabel,
  labels,
}: SelectFieldProps<T>) {
  const id = useId()

  return (
    <div>
      <label htmlFor={id} className={fieldVariants.label}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        // The browser only gives back strings; every option is one of `options`
        // or '', so this is safe.
        onChange={(event) => onChange(event.target.value as T | '')}
        className={fieldVariants.input}
      >
        {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
        {options.map((option) => (
          <option key={option} value={option}>
            {labels?.[option] ?? option}
          </option>
        ))}
      </select>
    </div>
  )
}

type CheckboxFieldProps = {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export function CheckboxField({ label, checked, onChange }: CheckboxFieldProps) {
  const id = useId()

  return (
    <div className="flex items-center gap-2">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 accent-green-600"
      />
      <label htmlFor={id} className="text-sm text-zinc-200">
        {label}
      </label>
    </div>
  )
}
