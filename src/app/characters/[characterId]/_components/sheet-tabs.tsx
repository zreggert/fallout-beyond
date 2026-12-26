'use client'

import { useState, type ReactNode } from 'react'

export type SheetTab = {
  id: string
  label: string
  content: ReactNode
}

// Holds the sheet's sections in two layouts with one set of components.
// Below lg: a tab bar, and only the chosen tab's sections are shown.
// lg and up: no tab bar. Every tab's wrapper becomes `display: contents`, so
// its sections act as items of the page grid and place themselves on it.
export function SheetTabs({ tabs }: { tabs: SheetTab[] }) {
  const [activeId, setActiveId] = useState(tabs[0]?.id)

  return (
    <div>
      <div
        role="tablist"
        aria-label="sheet sections"
        className="mb-4 flex overflow-auto border-b border-zinc-700 lg:hidden"
      >
        {tabs.map((tab) => {
          const active = tab.id === activeId

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={active}
              aria-controls={`panel-${tab.id}`}
              onClick={() => setActiveId(tab.id)}
              className={`-mb-px shrink-0 border-b-2 px-3 py-2 text-sm font-semibold ${active ? 'border-green-500 text-green-300' : 'border-transparent text-zinc-400 hover:text-zinc-200'}`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
      <div className="lg:grid lg:grid-cols-[4fr_4fr_3fr_4fr] lg:gap-4">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            id={`panel-${tab.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${tab.id}`}
            className={`${tab.id === activeId ? 'flex' : 'hidden'} flex-col gap-4 lg:contents`}
          >
            {tab.content}
          </div>
        ))}
      </div>
    </div>
  )
}
