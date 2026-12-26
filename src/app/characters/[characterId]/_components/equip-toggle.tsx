'use client'

import type { Armor } from '@/domain/schema/sheet.schema'
import { useSheetChange } from '../_hooks/use-sheet-change'

// The Worn checkbox on an armor row. It sends setEquipped, so it changes only
// whether the piece is worn, never anything else about it.
export function EquipToggle({ characterId, piece }: { characterId: string; piece: Armor }) {
  const { save, isPending, error } = useSheetChange(characterId)

  return (
    <div className="flex flex-col items-center">
      <input
        type="checkbox"
        checked={piece.equipped}
        onChange={(event) =>
          save({ type: 'setEquipped', id: piece.id, equipped: event.target.checked })
        }
        disabled={isPending}
        aria-label={`Wearing ${piece.name}`}
        className="h-4 w-4 accent-green-600 disabled:opacity-50"
      />
      {error && (
        <p role="alert" className="text-center text-[10px] text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
