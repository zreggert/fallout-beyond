import 'server-only'
import {createClient} from '@/lib/supabase/server'
import { findProfileById } from '@/repositories/profile-repository'
import { requireUser } from '@/services/auth-service'

const DEFAULT_DISPLAY_NAME = 'Wastelander'

export type MyProfile = {
    id: string
    displayName: string
    avatarUrl: string | null
}

export async function getMyProfile(): Promise<MyProfile> {
    const supabase = await createClient()
    const user = await requireUser(supabase)
    const profile = await findProfileById(supabase, user.id)

    return {
        id: user.id,
        displayName: profile?.displayName ?? user.user_metadata.full_name ?? DEFAULT_DISPLAY_NAME,
        avatarUrl: profile?.avatarUrl ?? user.user_metadata.avatar_url ?? null,
    }
}