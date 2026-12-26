import type { ReactNode } from 'react'
import { sheetVariants } from '@/components/ui/variant-styles'
import { type BannerColor, SheetBanner } from './sheet-banner'
import type { SheetTabId } from './sheet-tab-list'

// Below lg, a panel shows only while its tab is chosen: SheetTabs puts the
// chosen tab on its container as data-tab. Written out in full so Tailwind
// can find the class names.
const SHOW_ON_TAB: Record<SheetTabId, string> = {
  stats: 'hidden group-data-[tab=stats]:flex',
  skills: 'hidden group-data-[tab=skills]:flex',
  gear: 'hidden group-data-[tab=gear]:flex',
  notes: 'hidden group-data-[tab=notes]:flex',
}

type SheetPanelProps = {
  title: string
  color: BannerColor
  tab: SheetTabId
  // Where the panel sits on the wide-screen grid, or how it grows in a column.
  className?: string
  children: ReactNode
}

// One part of the sheet: a slanted banner on top of a bordered box. The box
// stretches to fill the panel, so panels in the same row line up.
export function SheetPanel({ title, color, tab, className = '', children }: SheetPanelProps) {
  return (
    <section className={`${SHOW_ON_TAB[tab]} flex-col lg:flex ${className}`}>
      <SheetBanner color={color}>{title}</SheetBanner>
      <div className={`flex-1 p-3 ${sheetVariants.box}`}>{children}</div>
    </section>
  )
}

// A column of panels on wide screens. Below lg it disappears (display:
// contents), so its panels join the page's single column in order.
export function SheetColumn({
  className = '',
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return <div className={`contents lg:flex lg:flex-col lg:gap-4 ${className}`}>{children}</div>
}
