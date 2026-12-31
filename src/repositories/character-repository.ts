import 'server-only'
import type { AppSupabaseClient } from '@/lib/supabase/server'
import type { TablesInsert, TablesUpdate } from '@/lib/supabase/types/database.types'
import { characterSheetSchema } from '@/domain/schema/sheet.schema'
import type {
  Character,
  CharacterChanges,
  CharacterEdit,
  CharacterRow,
  CharacterSummary,
  NewCharacter,
  SummaryRow,
} from '@/repositories/_types/character-repository.types'

const CHARACTER_COLUMNS =
  'id, owner_id, name, origin, level, xp, creation_step, creation_complete, sheet, campaign_id, created_at, updated_at, revision'
const SUMMARY_COLUMNS = 'id, name, origin, level, campaign_id, creation_complete, updated_at'

// The sheet column is plain JSON to the database. Checking it with the schema
// here means the rest of the app can trust it's a valid CharacterSheet.
function toCharacter(row: CharacterRow): Character {
  const sheet = characterSheetSchema.safeParse(row.sheet)
  if (!sheet.success) {
    throw new Error(`Character ${row.id} has an invalid sheet`, { cause: sheet.error })
  }

  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    origin: row.origin,
    level: row.level,
    xp: row.xp,
    creationStep: row.creation_step,
    creationComplete: row.creation_complete,
    sheet: sheet.data,
    campaignId: row.campaign_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    revision: row.revision,
  }
}

function toCharacterSummary(row: SummaryRow): CharacterSummary {
  return {
    id: row.id,
    name: row.name,
    origin: row.origin,
    level: row.level,
    campaignId: row.campaign_id,
    creationComplete: row.creation_complete,
    updatedAt: row.updated_at,
  }
}

// camelCase changes -> snake_case columns. Fields left undefined aren't sent,
// so they stay as they are in the database.
function toUpdateRow(changes: CharacterChanges): TablesUpdate<'characters'> {
  return {
    name: changes.name,
    origin: changes.origin,
    level: changes.level,
    xp: changes.xp,
    creation_step: changes.creationStep,
    creation_complete: changes.creationComplete,
    sheet: changes.sheet,
  }
}

export async function listCharactersByOwner(
  supabase: AppSupabaseClient,
  ownerId: string,
): Promise<CharacterSummary[]> {
  const { data, error } = await supabase
    .from('characters')
    .select(SUMMARY_COLUMNS)
    .eq('owner_id', ownerId)
    .order('updated_at', { ascending: false })

  if (error) {
    throw new Error(`Could not list characters: ${error.message}`, { cause: error })
  }

  return data.map(toCharacterSummary)
}

export async function findCharacterById(
  supabase: AppSupabaseClient,
  id: string,
): Promise<Character | null> {
  const { data, error } = await supabase
    .from('characters')
    .select(CHARACTER_COLUMNS)
    .eq('id', id)
    .maybeSingle()

  if (error) {
    throw new Error(`Could not load character ${id}: ${error.message}`, { cause: error })
  }

  return data ? toCharacter(data) : null
}

export async function insertCharacter(
  supabase: AppSupabaseClient,
  character: NewCharacter,
): Promise<Character> {
  const row: TablesInsert<'characters'> = {
    owner_id: character.ownerId,
    name: character.name,
    origin: character.origin,
    creation_step: character.creationStep,
    sheet: character.sheet,
  }

  const { data, error } = await supabase
    .from('characters')
    .insert(row)
    .select(CHARACTER_COLUMNS)
    .single()

  if (error) {
    throw new Error(`Could not create character: ${error.message}`, { cause: error })
  }

  return toCharacter(data)
}

// Returns null if the character doesn't exist or this user can't edit it.
export async function updateCharacter(
  supabase: AppSupabaseClient,
  id: string,
  changes: CharacterChanges,
): Promise<Character | null> {
  const { data, error } = await supabase
    .from('characters')
    .update(toUpdateRow(changes))
    .eq('id', id)
    .select(CHARACTER_COLUMNS)
    .maybeSingle()

  if (error) {
    throw new Error(`Could not update character ${id}: ${error.message}`, { cause: error })
  }

  return data ? toCharacter(data) : null
}

// Saves a play edit and records its event together, in one database call.
// Returns null if the character changed since expectedRevision (someone else
// saved first) or this user can't edit it. The service retries on null.
export async function applyCharacterEdit(
  supabase: AppSupabaseClient,
  edit: CharacterEdit,
): Promise<Character | null> {
  const { data, error } = await supabase
    .rpc('apply_character_edit', {
      p_character_id: edit.id,
      p_expected_revision: edit.expectedRevision,
      p_sheet: edit.sheet,
      p_level: edit.level,
      p_xp: edit.xp,
      p_event_type: edit.event.type,
      p_event_path: edit.event.path,
      p_old_value: edit.event.oldValue,
      p_new_value: edit.event.newValue,
    })
    .maybeSingle()

  if (error) {
    throw new Error(`Could not save changes to character ${edit.id}: ${error.message}`, {
      cause: error,
    })
  }

  return data ? toCharacter(data) : null
}

// Returns false if the character doesn't exist or this user can't delete it.
export async function deleteCharacter(supabase: AppSupabaseClient, id: string): Promise<boolean> {
  const { data, error } = await supabase.from('characters').delete().eq('id', id).select('id')

  if (error) {
    throw new Error(`Could not delete character ${id}: ${error.message}`, { cause: error })
  }

  return data.length > 0
}
