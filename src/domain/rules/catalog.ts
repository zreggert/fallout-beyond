import type { z } from 'zod'
import {
  CATALOG_TEMPLATE_SCHEMAS,
  type Catalog,
  type CatalogKind,
} from '@/domain/schema/catalog.schema'
import type { SheetChange } from '@/domain/schema/sheet-changes.schema'

// Adding something to a sheet: the change that can also share it.
export type AddEntryChange = Extract<SheetChange, { type: 'addEntry' }>

// The kinds players can share from their sheet: every kind but perks.
type ShareableKind = AddEntryChange['list']

// A template ready to share: its kind, the name the list goes by, and the data.
export type SharedEntry = {
  kind: ShareableKind
  name: string
  data: Catalog[ShareableKind][number]
}

// A row from the shared list, before it's checked.
type UncheckedRow = { kind: string; data: unknown }

// The rows of one kind whose data passes that kind's schema, in their order.
function templatesOf<T>(kind: CatalogKind, schema: z.ZodType<T>, rows: UncheckedRow[]): T[] {
  return rows.flatMap((row) => {
    if (row.kind !== kind) return []
    const parsed = schema.safeParse(row.data)
    return parsed.success ? [parsed.data] : []
  })
}

// Turns the shared list's rows into a Catalog grouped by kind. A row with an
// unknown kind or data that doesn't fit its schema (say, after a bad edit in
// the dashboard) is left out, so one broken row can't break the sheet page.
export function buildCatalog(rows: UncheckedRow[]): Catalog {
  return {
    weapons: templatesOf('weapons', CATALOG_TEMPLATE_SCHEMAS.weapons, rows),
    armor: templatesOf('armor', CATALOG_TEMPLATE_SCHEMAS.armor, rows),
    items: templatesOf('items', CATALOG_TEMPLATE_SCHEMAS.items, rows),
    ammo: templatesOf('ammo', CATALOG_TEMPLATE_SCHEMAS.ammo, rows),
    perks: templatesOf('perks', CATALOG_TEMPLATE_SCHEMAS.perks, rows),
  }
}

// The shared template with the name the player typed, ignoring capitals and
// spaces at the ends, or undefined if there isn't one. nameOf says which field
// is the name: the caliber for ammo, the name for everything else.
export function findTemplate<T>(
  templates: T[],
  typed: string,
  nameOf: (template: T) => string,
): T | undefined {
  const key = typed.trim().toLowerCase()
  if (key === '') return undefined
  return templates.find((template) => nameOf(template).toLowerCase() === key)
}

// The shareable part of a new sheet entry. The template schema drops what
// belongs to one sheet (the id, whether armor is worn, how many you carry).
// Ammo goes by its caliber; everything else by its name.
export function toSharedEntry(change: AddEntryChange): SharedEntry {
  const data = CATALOG_TEMPLATE_SCHEMAS[change.list].parse(change.entry)
  const name = 'caliber' in data ? data.caliber : data.name
  return { kind: change.list, name, data }
}
