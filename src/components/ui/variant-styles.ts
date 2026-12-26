// Shared Tailwind classes, so every page uses the same styles.
// Write class names out in full: Tailwind can't detect names built from pieces.

// Buttons.
// Usage: <button className={buttonVariants.primary}>
// Add layout classes alongside when needed: `${buttonVariants.primary} w-full`
export const buttonVariants = {
  primary:
    'rounded bg-green-700 px-4 py-2 font-semibold text-white hover:bg-green-600 disabled:opacity-60',
  secondary:
    'rounded border border-zinc-700 px-4 py-2 text-zinc-300 hover:border-zinc-500 disabled:opacity-40',
  danger:
    'rounded border border-zinc-700 px-4 py-2 text-zinc-300 hover:border-red-700 hover:text-red-300 disabled:opacity-40',
  stepper:
    'h-8 w-8 rounded border border-zinc-700 text-lg text-zinc-200 hover:border-green-700 disabled:opacity-30 disabled:hover:border-zinc-700',
  stepperSmall:
    'h-6 w-6 rounded border border-zinc-700 text-sm text-zinc-200 hover:border-green-700 disabled:opacity-30 disabled:hover:border-zinc-700',
  compact:
    'h-8 rounded border border-zinc-700 px-2 text-sm text-zinc-200 hover:border-green-700 disabled:opacity-30 disabled:hover:border-zinc-700',
} as const

export type ButtonVariant = keyof typeof buttonVariants

// Form fields.
// Usage: <label className={fieldVariants.label}> and <input className={fieldVariants.input}>
// The input style also works on <textarea> and <select>.
export const fieldVariants = {
  label: 'mb-1 block text-sm font-semibold text-green-300',
  input:
    'w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100 focus:border-green-600 focus:outline-none',
  compactInput:
    'h-8 w-16 rounded border border-zinc-700 bg-zinc-950 px-1 text-center text-zinc-100 focus:border-green-600 focus:outline-none',
} as const

export type FieldVariant = keyof typeof fieldVariants

// Headings.
// page: the one <h1> at the top of a page. Add its spacing where it's used,
// since that varies by page: `${headingVariants.page} mb-6`
// section: small labels above parts of a page, like "Skills" on the review step.
export const headingVariants = {
  page: 'text-2xl font-bold text-green-400',
  section: 'mb-2 text-sm font-semibold tracking-wide text-green-300 uppercase',
} as const

export type HeadingVariant = keyof typeof headingVariants

// Character sheet pieces, styled after the paper sheet.
// label: the dark bar on or beside a box, like "CHARACTER NAME".
// box: the bordered box it labels.
// tableHead: the header row of a sheet table.
export const sheetVariants = {
  label: 'bg-zinc-800 px-2 py-1 text-xs font-semibold tracking-wide text-zinc-300 uppercase',
  box: 'border border-zinc-700 bg-zinc-900',
  tableHead: 'bg-zinc-800 text-left text-xs font-semibold tracking-wide text-zinc-300 uppercase',
} as const
