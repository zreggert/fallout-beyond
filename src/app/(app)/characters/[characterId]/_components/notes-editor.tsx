'use client'

import { useState } from 'react'
import { buttonVariants, fieldVariants } from '@/components/ui/variant-styles'
import { TEXT_LIMITS } from '@/domain/rules/reference-data'
import { useSheetChange } from '../_hooks/use-sheet-change'

type NotesEditorProps = {
  characterId: string
  notes: string
}

// The sheet's notes box. Saves only when save is clicked, so each save is one
// event in the history.
export function NotesEditor({ characterId, notes }: NotesEditorProps) {
  const [draft, setDraft] = useState(notes)
  const [lastSeenNotes, setLastSeenNotes] = useState(notes)
  // True after a save worked, until the next edit. Errors come from the hook.
  const [saved, setSaved] = useState(false)
  const { save: saveChange, isPending, error, clearError } = useSheetChange(characterId)

  // The saved notes changed (our own save, or someone else's edit). If there
  // are no saved edits here, show the new text; otherwise keep what's typed.
  if (notes !== lastSeenNotes) {
    setLastSeenNotes(notes)
    if (draft === lastSeenNotes) setDraft(notes)
  }

  const hasChanges = draft !== notes

  function save() {
    setSaved(false)
    saveChange({ type: 'setNotes', notes: draft }, () => setSaved(true))
  }

  return (
    <div className="space-y-2">
      <textarea
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value)
          setSaved(false)
          clearError()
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
        {saved && !hasChanges && <p className="text-sm text-zinc-400">Saved</p>}
        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}
        {hasChanges && !isPending && <p className="text-sm text-zinc-500">Unsaved</p>}
      </div>
    </div>
  )
}
