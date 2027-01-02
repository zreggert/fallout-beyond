import { z } from 'zod'
import { ammoSchema, armorSchema, itemSchema, weaponSchema } from './sheet.schema'
import { SPECIAL_KEYS } from '@/domain/rules/reference-data'

// The shared list keeps a template of each entry: the parts every copy has in
// common. The id, whether armor is worn, and how many you carry belong to each
// sheet, so they're left out.
export const weaponTemplateSchema = weaponSchema.omit({ id: true })
export const armorTemplateSchema = armorSchema.omit({ id: true, equipped: true })
export const itemTemplateSchema = itemSchema.omit({ id: true, quantity: true })
export const ammoTemplateSchema = ammoSchema.omit({ id: true, quantity: true })

// A perk in the shared list: who can take it and how many times. What it does is
// left to the rulebook and the player's notes.
export const perkTemplateSchema = z.object({
  name: z.string().trim().min(1).max(100),
  maxRank: z.number().int().min(1),
  requirements: z.object({
    // Only the attributes it asks for, like { STR: 7 }.
    special: z.partialRecord(z.enum(SPECIAL_KEYS), z.number().int().min(1)),
    level: z.number().int().min(1),
    // How much the level requirement goes up for each rank after the first.
    levelIncrease: z.number().int().min(0),
    notRobot: z.boolean(),
    // Names of perks it can't be combined with.
    cannotHave: z.array(z.string().trim().min(1).max(100)),
    // Anything else. The app shows it but can't check it.
    other: z.string().trim().max(200),
  }),
})

// The kinds of entry in the shared list. The gear kinds match the sheet's list
// names, so an addEntry change's `list` can be passed straight through. Perks
// are added by the admin, not shared from a sheet.
export const CATALOG_KINDS = ['weapons', 'armor', 'items', 'ammo', 'perks'] as const
export type CatalogKind = (typeof CATALOG_KINDS)[number]

// Which schema checks a row's `data`, by its kind.
export const CATALOG_TEMPLATE_SCHEMAS = {
  weapons: weaponTemplateSchema,
  armor: armorTemplateSchema,
  items: itemTemplateSchema,
  ammo: ammoTemplateSchema,
  perks: perkTemplateSchema,
} as const satisfies Record<CatalogKind, z.ZodType>

export type WeaponTemplate = z.infer<typeof weaponTemplateSchema>
export type ArmorTemplate = z.infer<typeof armorTemplateSchema>
export type ItemTemplate = z.infer<typeof itemTemplateSchema>
export type AmmoTemplate = z.infer<typeof ammoTemplateSchema>
export type PerkTemplate = z.infer<typeof perkTemplateSchema>

// The whole shared list, grouped by kind, the way the sheet page uses it.
export type Catalog = {
  weapons: WeaponTemplate[]
  armor: ArmorTemplate[]
  items: ItemTemplate[]
  ammo: AmmoTemplate[]
  perks: PerkTemplate[]
}
