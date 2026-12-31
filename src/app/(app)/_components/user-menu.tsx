import { getMyProfile } from '@/services/profile-service'
import { signOutAction } from '../_actions/auth-actions'

// Who you're logged in as, with Sign out.
export async function UserMenu() {
  const profile = await getMyProfile()

  return (
    <div className="flex items-center gap-3 text-sm">
      {profile.avatarUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={profile.avatarUrl}
          alt=""
          width={28}
          height={28}
          className="rounded-full border border-green-700"
        />
      )}
      <span className="text-zinc-200">{profile.displayName}</span>
      <form action={signOutAction}>
        <button type="submit" className="text-zinc-400 hover:text-red-300">
          Sign Out
        </button>
      </form>
    </div>
  )
}
