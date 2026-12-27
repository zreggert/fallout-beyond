// The sheet's tabs on tablet and phone, in order. Every SheetPanel names the
// tab it belongs to.
export const SHEET_TABS = [
  { id: 'stats', label: 'S.P.E.C.I.A.L. & Stats' },
  { id: 'skills', label: 'Skills & Perks' },
  { id: 'gear', label: 'Gear' },
  { id: 'notes', label: 'Notes' },
] as const

export type SheetTabId = (typeof SHEET_TABS)[number]['id']
