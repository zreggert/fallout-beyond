'use client'

import { TextAreaField, TextField } from '@/components/ui/form-fields'
import { buttonVariants } from '@/components/ui/variant-styles'
import type { NamedText } from '@/domain/schema/npc.schema'
import { FormSection } from './form-section'

type NamedTextFieldsProps = {
  title: string
  // What one item is called on the buttons, like "ability".
  itemName: string
  items: NamedText[]
  onChange: (items: NamedText[]) => void
  max: number
}

// Special abilities or inventory: each a name, with text that can be left empty
// (inventory lines are often just "Pipe Gun").
export function NamedTextFields({ title, itemName, items, onChange, max }: NamedTextFieldsProps) {
  function update(index: number, item: NamedText) {
    onChange(items.map((other, i) => (i === index ? item : other)))
  }

  return (
    <FormSection title={title}>
      {items.length === 0 && <p className="text-sm text-zinc-500">None yet.</p>}

      {items.map((item, index) => (
        // Items have no id, and only this list changes them.
        <div key={index} className="space-y-2 rounded border border-zinc-800 p-3">
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <TextField
                label="Name"
                value={item.name}
                maxLength={100}
                required
                onChange={(name) => update(index, { ...item, name })}
              />
            </div>
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== index))}
              className={buttonVariants.danger}
            >
              Remove
            </button>
          </div>
          <TextAreaField
            label="Details"
            value={item.text}
            maxLength={5000}
            rows={2}
            onChange={(text) => update(index, { ...item, text })}
          />
        </div>
      ))}

      {items.length < max && (
        <button
          type="button"
          onClick={() => onChange([...items, { name: '', text: '' }])}
          className={buttonVariants.secondary}
        >
          Add {itemName}
        </button>
      )}
    </FormSection>
  )
}
