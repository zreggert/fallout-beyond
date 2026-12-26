import type { Json } from '@/lib/supabase/types/database.types'
import type { CatalogKind } from '@/domain/schema/catalog.schema'

// The data column is `jsonb not null`, so it's never JSON null.
type CatalogData = NonNullable<Json>

// One shared entry as the database returns it. `data` is still unchecked JSON;
// the service checks it with the schema for its kind.
export type CatalogRow = {
  kind: string
  name: string
  data: CatalogData
}

// What the service passes in to share an entry.
export type NewCatalogEntry = {
  kind: CatalogKind
  name: string
  data: CatalogData
}
