'use client'

import { useActionState, useState } from 'react'
import { createCharacterAction, type FormState } from '@/app/characters/_actions/character-actions'
import { ORIGINS } from '@/domain/rules/reference-data'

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
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-green-300">Origin</legend>
        <div className="space-y-2">
          {ORIGINS.map((option) => (
            <label
              key={option.id}
              className={`flex cursor-pointer gap-3 rounded-lg border p-4 ${
                origin === option.id
                  ? 'border-green-500 bg-green-950/40'
                  : 'border-zinc-700 bg-zinc-900 hover:border-green-800'
              }`}
            >
              <input
                type="radio"
                name="origin"
                value={option.id}
                checked={origin === option.id}
                onChange={() => setOrigin(option.id)}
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
      {state.error && (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded bg-green-700 px-4 py-2 font-semibold text-white hover:bg-green-600 disabled:opacity-60"
      >
        {isPending ? 'Creating...' : 'Create character'}
      </button>
    </form>
  )
}
