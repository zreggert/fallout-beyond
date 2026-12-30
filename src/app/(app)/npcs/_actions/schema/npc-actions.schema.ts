import { z } from 'zod'
import { npcSchema } from '@/domain/schema/npc.schema'

// Anything sent to a Server Action comes from the browser and could be anything,
// so these check it before the service sees it.

export type NpcInput = z.input<typeof npcSchema>

export const updateNpcSchema = z.object({ id: z.uuid(), statBlock: npcSchema })
export type UpdateNpcInput = z.input<typeof updateNpcSchema>
