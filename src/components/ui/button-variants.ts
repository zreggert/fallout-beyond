// Shared Tailwind classes for buttons, so every page uses the same styles.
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
} as const

export type ButtonVariant = keyof typeof buttonVariants
