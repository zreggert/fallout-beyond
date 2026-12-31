'use client'

import { useActionState } from 'react'
import { buttonVariants, fieldVariants } from '@/components/ui/variant-styles'
import { createCampaignAction, type FormState } from '../_actions/campaign-actions'

const initialState: FormState = { error: null }

// Name a campaign and you're its GM. The synopsis is optional, and can be written
// or changed later on the campaign's Overview. On success the action goes to its page.
export function NewCampaignForm() {
  const [state, formAction, isPending] = useActionState(createCampaignAction, initialState)

  return (
    <form action={formAction} className="space-y-3">
      <div>
        <label htmlFor="campaign-name" className={fieldVariants.label}>
          New campaign
        </label>
        <input
          id="campaign-name"
          name="name"
          maxLength={100}
          required
          autoComplete="off"
          placeholder="Campaign name"
          className={fieldVariants.input}
        />
      </div>
      <div>
        <label htmlFor="campaign-synopsis" className={fieldVariants.label}>
          Synopsis <span className="font-normal text-zinc-500">(optional)</span>
        </label>
        <textarea
          id="campaign-synopsis"
          name="synopsis"
          maxLength={5000}
          rows={3}
          placeholder="What's the campaign about? Your players will see this."
          className={fieldVariants.input}
        />
      </div>
      <button type="submit" disabled={isPending} className={buttonVariants.primary}>
        {isPending ? 'Creating...' : 'Create'}
      </button>
      {state.error && (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      )}
    </form>
  )
}
