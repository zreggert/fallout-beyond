import type { ReactNode } from 'react'
import { sheetVariants } from '@/components/ui/variant-styles'
import { type BannerColor, SheetBanner } from './sheet-banner'

type SheetPanelProps = {
  title: string
  color: BannerColor
  // Where the panel sits on the wide-screen grid, like 'lg:col-start-4 lg:row-span-3'.
  className?: string
  children: ReactNode
}

// One part of the sheet: a slanted banner on top of a bordered box. The box
// stretches to fill its grid cell, so panels in the same row line up.
export function SheetPanel({ title, color, className = '', children }: SheetPanelProps) {
  return (
    <section className={`flex flex-col ${className}`}>
      <SheetBanner color={color}>{title}</SheetBanner>
      <div className={`flex-1 p-3 ${sheetVariants.box}`}>{children}</div>
    </section>
  )
}
