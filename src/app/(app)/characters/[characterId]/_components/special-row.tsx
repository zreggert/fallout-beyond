import { SPECIAL_KEYS, SPECIAL_NAMES, type SpecialKey } from '@/domain/rules/reference-data'
import type { CharacterSheet } from '@/domain/schema/sheet.schema'
import { CogBadge } from './cog-badge'
import { type BannerColor, SheetBanner } from './sheet-banner'

// Each attribute's banner color, after the paper sheet.
const SPECIAL_COLORS: Record<SpecialKey, BannerColor> = {
  STR: 'teal',
  PER: 'amber',
  END: 'sky',
  CHA: 'orange',
  INT: 'stone',
  AGI: 'rose',
  LCK: 'violet',
}

// The seven attributes, each a colored banner over a cog. One row from sm up;
// 4 + 3 on phones.
export function SpecialRow({ special }: { special: CharacterSheet['special'] }) {
  return (
    <ul className="grid grid-cols-4 gap-2 sm:grid-cols-7">
      {SPECIAL_KEYS.map((key) => (
        <li key={key} className="flex flex-col items-center gap-1">
          <SheetBanner color={SPECIAL_COLORS[key]} as="p">
            <abbr title={SPECIAL_NAMES[key]} className="no-underline">
              {key}
            </abbr>
          </SheetBanner>
          <CogBadge size="sm">
            <span className="text-xl">{special[key]}</span>
          </CogBadge>
        </li>
      ))}
    </ul>
  )
}
