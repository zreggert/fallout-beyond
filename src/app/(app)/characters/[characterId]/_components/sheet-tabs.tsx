'use client'

import { useState, type ReactNode } from 'react'
import { ReadOnly } from './read-only'
import { SHEET_TABS, type SheetTabId } from './sheet-tab-list'

// The sheet's tab bar (below lg) and the grid the panels sit in.
// The chosen tab goes on the container as data-tab, and each SheetPanel shows
// itself only when data-tab matches its own tab (see sheet-panel.tsx). From lg
// up the tab bar is hidden and every panel shows. So the page can arrange
// panels in any columns it likes, whichever tab they belong to.
// readOnly turns off the controls in the panels, but not the tab bar, so a GM
// can still move between tabs.
export function SheetTabs({
  readOnly = false,
  children,
}: {
  readOnly?: boolean
  children: ReactNode
}) {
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

      <ReadOnly when={readOnly}>
        <div data-tab={activeTab} className="group flex flex-col gap-4 lg:grid lg:grid-cols-12">
          {children}
        </div>
      </ReadOnly>
    </div>
  )
}
