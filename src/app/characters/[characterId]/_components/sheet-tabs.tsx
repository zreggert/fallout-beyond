'use client'

import { useState, type ReactNode } from 'react'
import { SHEET_TABS, type SheetTabId } from './sheet-tab-list'

// The sheet's tab bar (below lg) and the grid the panels sit in.
// The chosen tab goes on the container as data-tab, and each SheetPanel shows
// itself only when data-tab matches its own tab (see sheet-panel.tsx). From lg
// up the tab bar is hidden and every panel shows. So the page can arrange
// panels in any columns it likes, whichever tab they belong to.
export function SheetTabs({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTab] = useState<SheetTabId>(SHEET_TABS[0].id)

  return (
    <div>
      <div
        role="tablist"
        aria-label="Sheet sections"
        className="mb-4 flex overflow-x-auto border-b border-zinc-700 lg:hidden"
      >
        {SHEET_TABS.map((tab) => {
          const active = tab.id === activeTab

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`-mb-px shrink-0 border-b-2 px-3 py-2 text-sm font-semibold ${active ? 'border-green-500 text-green-300' : 'border-transparent text-zinc-400 hover:text-zinc-200'}`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      <div
        data-tab={activeTab}
        className="group flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,4fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr_auto_auto]"
      >
        {children}
      </div>
    </div>
  )
}
