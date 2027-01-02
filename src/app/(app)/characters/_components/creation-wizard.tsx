'use client'

import { useState, useTransition } from 'react'
import { finishCreationAction, saveCreationStepAction } from '../_actions/character-actions'
import {
  CREATION_STEPS,
  isOriginId,
  perksRequired,
  validateCreation,
  validateStep,
  type CreationDraft,
} from '@/domain/rules/character-creation'
import type { PerkTemplate } from '@/domain/schema/catalog.schema'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'
import { buttonVariants } from '@/components/ui/variant-styles'
import type { Character } from '@/repositories/_types/character-repository.types'
import { GearStep } from './gear-step'
import { OriginStep } from './origin-step'
import { PerkStep } from './perk-step'
import { ReviewStep } from './review-step'
import { SpecialStep } from './special-step'
import { SkillsStep } from './skills-step'

type CreationWizardProps = {
  character: Character
  // The perks to choose from, and what each requires.
  perkList: PerkTemplate[]
}

export function CreationWizard({ character, perkList }: CreationWizardProps) {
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
  const problem = validateStep(step, draft, perkList)
  const isLastStep = step === CREATION_STEPS.length - 1
  const creationProblem = isLastStep ? validateCreation(draft, perkList) : null

  function updateDraft(changes: Partial<CreationDraft>) {
    setDraft((current) => ({ ...current, ...changes }))
    setError(null)
  }

  function updateSheet(changes: Partial<CharacterSheet>) {
    setDraft((current) => ({ ...current, sheet: { ...current.sheet, ...changes } }))
    setError(null)
  }

  function renderStep() {
    if (step === 0) {
      return (
        <OriginStep
          name={draft.name}
          origin={draft.origin}
          savedOrigin={savedOrigin}
          sheet={draft.sheet}
          onChange={updateDraft}
          onSheetChange={updateSheet}
        />
      )
    }
    if (step === 1 && isOriginId(draft.origin)) {
      return (
        <SpecialStep
          origin={draft.origin}
          sheet={draft.sheet}
          onChange={(special) => updateSheet({ special })}
        />
      )
    }
    if (step === 2 && isOriginId(draft.origin)) {
      return <SkillsStep origin={draft.origin} sheet={draft.sheet} onChange={updateSheet} />
    }
    if (step === 3 && isOriginId(draft.origin)) {
      return (
        <PerkStep
          origin={draft.origin}
          sheet={draft.sheet}
          required={perksRequired(draft.origin, draft.sheet)}
          perkList={perkList}
          onChange={(perks) => updateSheet({ perks })}
        />
      )
    }
    if (step === 4) {
      return <GearStep />
    }
    if (step === 5) {
      return <ReviewStep draft={draft} perkList={perkList} onGoTo={goTo} />
    }
    return <p className="text-zinc-400">The {CREATION_STEPS[step]} step is coming soon.</p>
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

  // Saves the review step first, so the server finishes exactly what the player
  // is looking at. Then it re-checks every step and marks the character complete.
  function handleFinish() {
    startTransition(async () => {
      const saved = await saveCreationStepAction({ id: character.id, step, ...draft })
      if (!saved.ok) {
        setError(saved.error)
        return
      }

      // On success the action redirects to the sheet, so only errors come back.
      const result = await finishCreationAction(character.id)
      setError(result.error)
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
      <div className="rounded-lg border border-green-900 bg-zinc-900 p-6">{renderStep()}</div>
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
          className={buttonVariants.secondary}
        >
          Back
        </button>
        {isLastStep ? (
          <button
            type="button"
            onClick={handleFinish}
            disabled={creationProblem !== null || isPending}
            className={buttonVariants.primary}
          >
            {isPending ? 'Finishing...' : 'Finish character'}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            disabled={problem !== null || isPending}
            className={buttonVariants.primary}
          >
            {isPending ? 'Saving...' : 'Next'}
          </button>
        )}
      </div>
    </div>
  )
}
