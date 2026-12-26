import { buttonVariants } from './variant-styles'

type DialogActionsProps = {
  isPending: boolean
  canSave: boolean
  error: string | null
  onCancel: () => void
  // Only when editing something that exists. Adds a Delete button on the left.
  onDelete?: () => void
}

// The bottom of an editor dialog: the last error, then Delete, Cancel, and
// Save. Save is a submit button, so pressing Enter in a field saves too.
export function DialogActions({
  isPending,
  canSave,
  error,
  onCancel,
  onDelete,
}: DialogActionsProps) {
  return (
    <div className="space-y-2 pt-2">
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
      <div className="flex items-center gap-2">
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            disabled={isPending}
            className={buttonVariants.danger}
          >
            Delete
          </button>
        )}
        <button type="button" onClick={onCancel} className={`${buttonVariants.secondary} ml-auto`}>
          Cancel
        </button>
        <button type="submit" disabled={isPending || !canSave} className={buttonVariants.primary}>
          {isPending ? 'Saving...' : 'Save'}
        </button>
      </div>
    </div>
  )
}
