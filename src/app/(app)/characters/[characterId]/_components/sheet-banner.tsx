import type { ReactNode } from 'react'

const BANNER_COLORS = {
  green: 'bg-green-800 text-green-50',
  orange: 'bg-orange-800 text-orange-50',
  teal: 'bg-teal-800 text-teal-50',
  rose: 'bg-rose-800 text-rose-50',
  sky: 'bg-sky-800 text-sky-50',
  stone: 'bg-stone-600 text-stone-50',
  amber: 'bg-amber-800 text-amber-50',
  violet: 'bg-violet-800 text-violet-50',
} as const

export type BannerColor = keyof typeof BANNER_COLORS

type SheetBannerProps = {
  color: BannerColor
  // h2 for section titles; p for labels that aren't headings, like "Strength".
  as?: 'h2' | 'p'
  children: ReactNode
}

// The slanted colored tab above each part of the paper sheet. clip-path cuts
// the bottom-right corner off at an angle.
export function SheetBanner({ color, as: Tag = 'h2', children }: SheetBannerProps) {
  return (
    <Tag
      className={`inline-block py-1 pr-6 pl-3 text-sm font-bold tracking-wide uppercase italic [clip-path:polygon(0_0,100%_0,calc(100%_-_0.75rem)_100%,0_100%)] ${BANNER_COLORS[color]}`}
    >
      {children}
    </Tag>
  )
}
