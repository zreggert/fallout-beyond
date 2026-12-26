import 'server-only'
import { createClient } from '@/lib/supabase/server'
import { insertCatalogEntry, listCatalogEntries } from '@/repositories/catalog-repository'
import { requireUser } from '@/services/auth-service'
import { buildCatalog, toSharedEntry, type AddEntryChange } from '@/domain/rules/catalog'
import type { Catalog } from '@/domain/schema/catalog.schema'

// Everything in the shared list, grouped by kind, for the editors' suggestions.
export async function getCatalog(): Promise<Catalog> {
  const supabase = await createClient()
  await requireUser(supabase)
  return buildCatalog(await listCatalogEntries(supabase))
}

// Shares a new sheet entry with the group. Returns false if something with the
// same kind and name was already shared, which counts as done.
export async function shareEntry(change: AddEntryChange): Promise<boolean> {
  const supabase = await createClient()
  await requireUser(supabase)
  return insertCatalogEntry(supabase, toSharedEntry(change))
}
