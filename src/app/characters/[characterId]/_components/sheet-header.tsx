import type { ReactNode } from 'react'
import { sheetVariants } from '@/components/ui/variant-styles'
import { xpForLevel } from '@/domain/rules/advancement'
import { CogBadge } from './cog-badge'
import { XpEarned } from './xp-earned'

type SheetHeaderProps = {
  characterId: string
  name: string
  originName: string
  level: number
  xp: number
}

// The top of the paper sheet: name on the left, XP and origin in the middle,
// level in a cog on the right. On phones it stacks, and the level moves into
// the name box.
export function SheetHeader({ characterId, name, originName, level, xp }: SheetHeaderProps) {
  const nextLevelXp = xpForLevel(level + 1)
  const readyToLevel = xp >= nextLevelXp

  return (
    <header className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-center">
      <div className={sheetVariants.box}>
        <p className={sheetVariants.label}>Character name</p>
        <div className="flex items-center justify-between gap-2 px-2 py-2">
          <h1 className="text-2xl font-bold text-green-400">{name}</h1>
          {/* Phones only: the level sits in the name box. */}
          <div className="flex items-center gap-1 sm:hidden">
            <p className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">Level</p>
            <CogBadge size="sm">{level}</CogBadge>
          </div>
        </div>
      </div>

      <dl className="space-y-1">
        <HeaderField label="XP earned">
          <XpEarned characterId={characterId} xp={xp} />
        </HeaderField>
        <HeaderField label="XP to next level">
          <span className={readyToLevel ? 'font-semibold text-green-300' : ''}>
            {nextLevelXp}
            {readyToLevel && ' (ready to level up)'}
          </span>
        </HeaderField>
        <HeaderField label="Origin">{originName}</HeaderField>
      </dl>

      {/* sm and up: the level gets its own column, like the paper sheet. */}
      <div className="hidden flex-col items-center gap-1 justify-self-center sm:flex">
        <CogBadge size="lg">{level}</CogBadge>
        <p className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">Level</p>
      </div>
    </header>
  )
}

// One labelled row: a dark label bar on the left, the value on the right.
function HeaderField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={`flex ${sheetVariants.box}`}>
      <dt className={`flex w-36 shrink-0 items-center ${sheetVariants.label}`}>{label}</dt>
      <dd className="flex flex-1 items-center px-2 py-1 text-sm text-zinc-100">{children}</dd>
    </div>
  )
}
