'use client'

import { useActionState } from 'react'
import { buttonVariants, fieldVariants } from '@/components/ui/variant-styles'
import { createCampaignAction, type FormState } from '../_actions/campaign-actions'

const initialState: FormState = { error: null }

// Name a campaign and you're its GM. On success the action goes to its page.
export function NewCampaignForm() {
  const [state, formAction, isPending] = useActionState(createCampaignAction, initialState)

  return (
    <form action={formAction} className="space-y-2">
      <label htmlFor="campaign-name" className={fieldVariants.label}>
        New campaign
      </label>
      <div className="flex gap-2">
        <input
          id="campaign-name"
          name="name"
          maxLength={100}
          required
          autoComplete="off"
          placeholder="Campaign name"
          className={fieldVariants.input}
        />
        <button type="submit" disabled={isPending} className={buttonVariants.primary}>
          {isPending ? 'Creating...' : 'Create'}
        </button>
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      )}
    </form>
  )
}
