import type { ReactNode } from 'react'
import { headingVariants } from '@/components/ui/variant-styles'

// One part of the NPC form, in a box with a heading.
export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 space-y-4 rounded-lg border border-green-900 bg-zinc-900 p-4">
      <legend className={`${headingVariants.section} mb-0 px-1`}>{title}</legend>
      {children}
    </fieldset>
  )
}
