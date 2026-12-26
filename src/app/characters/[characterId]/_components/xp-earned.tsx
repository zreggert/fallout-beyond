'use client'

import { useState, useTransition, type SubmitEvent } from 'react'
import { buttonVariants, fieldVariants } from '@/components/ui/variant-styles'
import { changeCharacterAction } from '../../_actions/character-actions'

type XpEarnedProps = {
  characterId: string
  xp: number
}

// XP earned, with a box to add more. Type an amount and press Enter or Add.
// A negative amount takes XP away, for fixing mistakes.
export function XpEarned({ characterId, xp }: XpEarnedProps) {
  const [amountText, setAmountText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // Number('') is 0, so an empty box counts as invalid too.
  const amount = Number(amountText)
  const amountIsValid = Number.isInteger(amount) && amount !== 0

  function addXp(event: SubmitEvent<HTMLFormElement>) {
    // Stop the browser's own form submit, which would reload the page.
    event.preventDefault()
    if (!amountIsValid) return

    setError(null)
    startTransition(async () => {
      const result = await changeCharacterAction({
        id: characterId,
        change: { type: 'adjust', field: 'xp', amount },
      })
      if (result.ok) setAmountText('')
      else setError(result.error)
    })
  }

  return (
    <div className="flex flex-1 flex-wrap items-center gap-2">
      <span className={`font-bold ${isPending ? 'opacity-50' : ''}`}>{xp}</span>
      <form onSubmit={addXp} className="ml-auto flex items-center gap-1">
        <input
          type="number"
          placeholder="+XP"
          value={amountText}
          onChange={(event) => {
            setAmountText(event.target.value)
            setError(null)
          }}
          aria-label="XP to add"
          className={fieldVariants.compactInput}
        />
        <button
          type="submit"
          disabled={isPending || !amountIsValid}
          className={buttonVariants.compact}
        >
          Add
        </button>
      </form>
      {error && (
        <p role="alert" className="w-full text-right text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
