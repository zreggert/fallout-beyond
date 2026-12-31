import type { ReactNode } from 'react'

type ReadOnlyProps = {
  when: boolean
  children: ReactNode
}

// Turns off every button and field inside it, for a GM looking at a player's
// sheet. The browser does the work: a disabled <fieldset> disables all the form
// controls in it. When `when` is false, the children are left as they are. The
// database refuses a GM's edits anyway; this just stops the sheet offering them.
export function ReadOnly({ when, children }: ReadOnlyProps) {
  if (!when) return children

  return (
    <fieldset disabled className="min-w-0">
      {children}
    </fieldset>
  )
}
