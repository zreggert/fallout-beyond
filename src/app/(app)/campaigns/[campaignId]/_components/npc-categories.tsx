'use client'

import { useState, useTransition, type SubmitEvent } from 'react'
import { Dialog } from '@/components/ui/dialog'
import { DialogActions } from '@/components/ui/dialog-actions'
import { TextField } from '@/components/ui/form-fields'
import { buttonVariants } from '@/components/ui/variant-styles'
import type { NpcCategory } from '@/repositories/_types/campaign-npc-repository.types'
import {
  createNpcCategoryAction,
  deleteNpcCategoryAction,
  renameNpcCategoryAction,
} from '../../_actions/campaign-npc-actions'

type NpcCategoriesProps = {
  campaignId: string
  categories: NpcCategory[]
}

// The GM's own categories for this campaign's NPCs. Click one to rename or delete it.
export function NpcCategories({ campaignId, categories }: NpcCategoriesProps) {
  // The category being edited, 'new' for a new one, or null when no dialog is open.
  const [editing, setEditing] = useState<NpcCategory | 'new' | null>(null)

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-zinc-400">Categories:</span>
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          onClick={() => setEditing(category)}
          className={buttonVariants.compact}
        >
          {category.name}
        </button>
      ))}
      <button
        type="button"
        onClick={() => setEditing('new')}
        className="text-sm text-green-400 hover:text-green-300"
      >
        + New category
      </button>

      {/* Only rendered while open, so the field starts from the current name each time. */}
      {editing !== null && (
        <CategoryDialog
          campaignId={campaignId}
          category={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}

type CategoryDialogProps = {
  campaignId: string
  // null when making a new category.
  category: NpcCategory | null
  onClose: () => void
}

function CategoryDialog({ campaignId, category, onClose }: CategoryDialogProps) {
  const [name, setName] = useState(category?.name ?? '')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const trimmed = name.trim()
  const canSave = trimmed !== '' && trimmed !== category?.name

  function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave) return

    setError(null)
    startTransition(async () => {
      const result = category
        ? await renameNpcCategoryAction({ campaignId, categoryId: category.id, name })
        : await createNpcCategoryAction({ campaignId, name })
      if (result.error) setError(result.error)
      else onClose()
    })
  }

  function remove(existing: NpcCategory) {
    const confirmed = window.confirm(
      `Delete the category ${existing.name}? Its NPCs stay in the campaign with no category.`,
    )
    if (!confirmed) return

    setError(null)
    startTransition(async () => {
      const result = await deleteNpcCategoryAction({ campaignId, categoryId: existing.id })
      if (result.error) setError(result.error)
      else onClose()
    })
  }

  return (
    <Dialog open onClose={onClose} title={category ? 'Edit category' : 'New category'}>
      <form onSubmit={save} className="space-y-3">
        <TextField label="Name" value={name} onChange={setName} maxLength={50} required />
        <DialogActions
          isPending={isPending}
          canSave={canSave}
          error={error}
          onCancel={onClose}
          onDelete={category ? () => remove(category) : undefined}
        />
      </form>
    </Dialog>
  )
}
