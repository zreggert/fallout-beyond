'use client'

import { useState, useTransition } from 'react'
import { buttonVariants, fieldVariants } from '@/components/ui/variant-styles'
import { TEXT_LIMITS } from '@/domain/rules/reference-data'
import { changeCharacterAction } from '../../_actions/character-actions'

type NotesEditorProps = {
  characterId: string
  notes: string
}

type SaveStatus = { kind: 'saved' } | { kind: 'error'; message: string } | null

// The sheet's notes box. Saves only when save is clicked, so each save is one
// event in the history.
export function NotesEditor({ characterId, notes }: NotesEditorProps) {
  const [draft, setDraft] = useState(notes)
  const [lastSeenNotes, setLastSeenNotes] = useState(notes)
  const [status, setStatus] = useState<SaveStatus>(null)
  const [isPending, startTransition] = useTransition()

  // The saved notes changed (our own save, or someone else's edit). If there
  // are no saved edits here, show the new text; otherwise keep what's typed.
  if (notes !== lastSeenNotes) {
    setLastSeenNotes(notes)
    if (draft === lastSeenNotes) setDraft(notes)
  }

  const hasChanges = draft !== notes

  function save() {
    setStatus(null)
    startTransition(async () => {
      const result = await changeCharacterAction({
        id: characterId,
        change: { type: 'setNotes', notes: draft },
      })
      setStatus(result.ok ? { kind: 'saved' } : { kind: 'error', message: result.error })
    })
  }

  return (
    <div className="space-y-2">
      <textarea
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value)
          setStatus(null)
        }}
        maxLength={TEXT_LIMITS.notes}
        rows={6}
        placeholder="Quests, contacts, things to remember..."
        aria-label="Notes"
        className={fieldVariants.input}
      />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={isPending || !hasChanges}
          className={buttonVariants.primary}
        >
          {isPending ? 'Saving...' : 'Save notes'}
        </button>
        {status?.kind === 'saved' && !hasChanges && <p className="text-sm text-zinc-400">Saved</p>}
        {status?.kind === 'error' && (
          <p role="alert" className="text-sm text-red-400">
            {status.message}
          </p>
        )}
        {hasChanges && !isPending && <p className="text-sm text-zinc-500">Unsaved</p>}
      </div>
    </div>
  )
}
