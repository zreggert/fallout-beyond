'use client'

import { useState, useTransition } from 'react'
import { saveCreationStepAction } from '../_actions/character-actions'
import { CREATION_STEPS, validateStep, type CreationDraft } from '@/domain/rules/character-creation'
import type { Character } from '@/repositories/character-repository'
import { OriginStep } from './origin-step'

export function CreationWizard({ character }: { character: Character }) {
  const [draft, setDraft] = useState<CreationDraft>({
    name: character.name,
    origin: character.origin,
    sheet: character.sheet,
  })
  const [savedOrigin, setSavedOrigin] = useState(character.origin)
  const [step, setStep] = useState(character.creationStep)
  const [reached, setReached] = useState(character.creationStep) // furtherest step unlocked
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // Checked on every render, so the Next button reacts as the player types.
  const problem = validateStep(step, draft)
  const isLastStep = step === CREATION_STEPS.length - 1

  function updateDraft(changes: Partial<CreationDraft>) {
    setDraft((current) => ({ ...current, ...changes }))
    setError(null)
  }

  function goTo(target: number) {
    if (target > reached) return
    setStep(target)
    setError(null)
  }

  function handleNext() {
    startTransition(async () => {
      const result = await saveCreationStepAction({ id: character.id, step, ...draft })
      if (!result.ok) {
        setError(result.error)
        return
      }

      // Use what the server saved. It may have changed things,
      // like resetting SPECIAL after an origin change.
      const saved = result.character
      setDraft({ name: saved.name, origin: saved.origin, sheet: saved.sheet })
      setSavedOrigin(saved.origin)
      setReached(saved.creationStep)
      setStep(Math.min(step + 1, saved.creationStep))
    })
  }

  return (
    <div>
      <ol className="mb-6 flex flex-wrap gap-2">
        {CREATION_STEPS.map((label, index) => (
          <li key={label}>
            <button
              type="button"
              onClick={() => goTo(index)}
              disabled={index > reached || isPending}
              aria-current={index === step ? 'step' : undefined}
              className={`rounded border px-3 py-1 text-sm ${
                index === step
                  ? 'border-green-500 bg-green-950/40 text-green-300'
                  : 'border-zinc-700 text-zinc-400 hover:border-green-800 disabled:opacity-40 disabled:hover:border-zinc-700'
              }`}
            >
              {index + 1}. {label}
            </button>
          </li>
        ))}
      </ol>
      <div className="rounded-lg border border-green-900 bg-zinc-900 p-6">
        {step === 0 ? (
          <OriginStep
            name={draft.name}
            origin={draft.origin}
            savedOrigin={savedOrigin}
            onChange={updateDraft}
          />
        ) : (
          <p className="text-zinc-400">The {CREATION_STEPS[step]} step is coming soon.</p>
        )}
      </div>
      {error ? (
        <p role="alert" className="mt-4 text-sm text-red-400">
          {error}
        </p>
      ) : (
        problem && <p className="mt-4 text-sm text-zinc-400">{problem}</p>
      )}

      <div className="mt-6 flex justify-between">
        <button
          type="button"
          onClick={() => goTo(step - 1)}
          disabled={step === 0 || isPending}
          className="rounded border border-zinc-700 px-4 py-2 text-zinc-300 hover:border-zinc-500 disabled:opacity-40"
        >
          Back
        </button>
        {!isLastStep && (
          <button
            type="button"
            onClick={handleNext}
            disabled={problem !== null || isPending}
            className="rounded bg-green-700 px-4 py-2 font-semibold text-white hover:bg-green-600 disabled:opacity-60"
          >
            {isPending ? 'Saving...' : 'Next'}
          </button>
        )}
      </div>
    </div>
  )
}
