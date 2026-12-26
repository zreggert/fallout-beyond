import 'server-only'
import type { AppSupabaseClient } from '@/lib/supabase/server'
import type { CatalogRow, NewCatalogEntry } from '@/repositories/_types/catalog-repository.types'

const CATALOG_COLUMNS = 'kind, name, data'

// Postgres's error code for "this would break a unique constraint". For
// catalog_entries, that means the same kind and name is already shared.
const UNIQUE_VIOLATION = '23505'

// Every shared entry, in name order (ignoring capitals).
export async function listCatalogEntries(supabase: AppSupabaseClient): Promise<CatalogRow[]> {
  const { data, error } = await supabase
    .from('catalog_entries')
    .select(CATALOG_COLUMNS)
    .order('name_key')

  if (error) {
    throw new Error(`Could not load the shared list: ${error.message}`, { cause: error })
  }

  return data
}

// Shares one entry. Returns false if the same kind and name is already in the
// list (names ignore capitals), so the caller can treat that as done.
export async function insertCatalogEntry(
  supabase: AppSupabaseClient,
  entry: NewCatalogEntry,
): Promise<boolean> {
  const { error } = await supabase
    .from('catalog_entries')
    .insert({ kind: entry.kind, name: entry.name, data: entry.data })

  if (error?.code === UNIQUE_VIOLATION) return false
  if (error) {
    throw new Error(`Could not share ${entry.name}: ${error.message}`, { cause: error })
  }

  return true
}
