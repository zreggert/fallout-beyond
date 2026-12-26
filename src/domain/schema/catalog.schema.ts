import { z } from 'zod'
import { ammoSchema, armorSchema, itemSchema, weaponSchema } from './sheet.schema'

// The shared list keeps a template of each entry: the parts every copy has in
// common. The id, whether armor is worn, and how many you carry belong to each
// sheet, so they're left out.
export const weaponTemplateSchema = weaponSchema.omit({ id: true })
export const armorTemplateSchema = armorSchema.omit({ id: true, equipped: true })
export const itemTemplateSchema = itemSchema.omit({ id: true, quantity: true })
export const ammoTemplateSchema = ammoSchema.omit({ id: true, quantity: true })

// The kinds of entry in the shared list. They match the sheet's list names, so
// an addEntry change's `list` can be passed straight through.
export const CATALOG_KINDS = ['weapons', 'armor', 'items', 'ammo'] as const
export type CatalogKind = (typeof CATALOG_KINDS)[number]

// Which schema checks a row's `data`, by its kind.
export const CATALOG_TEMPLATE_SCHEMAS = {
  weapons: weaponTemplateSchema,
  armor: armorTemplateSchema,
  items: itemTemplateSchema,
  ammo: ammoTemplateSchema,
} as const satisfies Record<CatalogKind, z.ZodType>

export type WeaponTemplate = z.infer<typeof weaponTemplateSchema>
export type ArmorTemplate = z.infer<typeof armorTemplateSchema>
export type ItemTemplate = z.infer<typeof itemTemplateSchema>
export type AmmoTemplate = z.infer<typeof ammoTemplateSchema>

// The whole shared list, grouped by kind, the way the sheet page uses it.
export type Catalog = {
  weapons: WeaponTemplate[]
  armor: ArmorTemplate[]
  items: ItemTemplate[]
  ammo: AmmoTemplate[]
}
