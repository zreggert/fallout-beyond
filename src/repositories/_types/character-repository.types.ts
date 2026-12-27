import type { Tables } from '@/lib/supabase/types/database.types'
import type { SheetEvent } from '@/domain/rules/sheet-changes'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'

export type Character = {
  id: string
  ownerId: string
  name: string
  origin: string | null
  level: number
  xp: number
  creationStep: number
  creationComplete: boolean
  sheet: CharacterSheet
  campaignId: string | null
  createdAt: string
  updatedAt: string
  revision: number
}

// The list page only needs a few columns, not the whole sheet.
export type CharacterSummary = Pick<
  Character,
  'id' | 'name' | 'origin' | 'level' | 'campaignId' | 'creationComplete' | 'updatedAt'
>

// What the service passes in. Only the fields it's allowed to set.
export type NewCharacter = Pick<Character, 'ownerId' | 'name' | 'origin' | 'creationStep' | 'sheet'>
export type CharacterChanges = Partial<
  Pick<
    Character,
    'name' | 'origin' | 'level' | 'xp' | 'creationStep' | 'creationComplete' | 'sheet'
  >
>

// Everything the database needs to save one play edit: the new state, the
// revision it was based on, and the event to record.
export type CharacterEdit = {
  id: string
  expectedRevision: number
  level: number
  xp: number
  sheet: CharacterSheet
  event: SheetEvent
}

// Database rows, as Supabase returns them. Only the repository uses these.
export type CharacterRow = Tables<'characters'>
export type SummaryRow = Pick<
  CharacterRow,
  'id' | 'name' | 'origin' | 'level' | 'campaign_id' | 'creation_complete' | 'updated_at'
>
