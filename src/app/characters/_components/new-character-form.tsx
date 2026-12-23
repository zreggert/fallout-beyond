'use client'

import { useActionState, useState } from 'react'
import { createCharacterAction, type FormState } from '@/app/characters/_actions/character-actions'
import { buttonVariants } from '@/components/ui/button-variants'
import { OriginPicker } from './origin-picker'

const initialState: FormState = { error: null }

export function NewCharacterForm() {
  const [state, formAction, isPending] = useActionState(createCharacterAction, initialState)

  const [name, setName] = useState('')
  const [origin, setOrigin] = useState('')

  return (
    <form action={formAction} className="space-y-6">
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-semibold text-green-300">
          Name
        </label>
        <input
          id="name"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={100}
          autoComplete="off"
          className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100 focus:border-green-600 focus:outline-none"
        />
      </div>
      <OriginPicker value={origin} onChange={setOrigin} />
      {state.error && (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={isPending} className={`${buttonVariants.primary} w-full`}>
        {isPending ? 'Creating...' : 'Create character'}
      </button>
    </form>
  )
}
