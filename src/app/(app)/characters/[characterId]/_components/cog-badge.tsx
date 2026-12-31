import type { ReactNode } from 'react'

// Points for a cog outline in a 100 x 100 box. Each tooth is four corners:
// two on the outer edge, then two on the inner edge.
function cogPoints(teeth: number, outer: number, inner: number): string {
  const corners = teeth * 4
  const points: string[] = []

  for (let i = 0; i < corners; i++) {
    const radius = i % 4 < 2 ? outer : inner
    const angle = (i / corners) * Math.PI * 2
    const x = 50 + radius * Math.cos(angle)
    const y = 50 + radius * Math.sin(angle)
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`)
  }

  return points.join(' ')
}

// Worked out once when the file loads, not on every render.
const COG_POINTS = cogPoints(12, 48, 41)

const COG_SIZES = {
  sm: 'h-12 w-12 text-base',
  md: 'h-16 w-16 text-xl',
  lg: 'h-20 w-20 text-3xl',
  // Small on phones, large from the sm breakpoint up.
  'sm-lg': 'h-12 w-12 text-base sm:h-20 sm:w-20 sm:text-3xl',
} as const

type CogBadgeProps = {
  size?: keyof typeof COG_SIZES
  children: ReactNode
}

// A value inside a cog, like the round badges on the paper sheet.
export function CogBadge({ size = 'md', children }: CogBadgeProps) {
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center font-bold text-zinc-100 ${COG_SIZES[size]}`}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 h-full w-full">
        <polygon points={COG_POINTS} strokeWidth={2} className="fill-zinc-900 stroke-zinc-600" />
      </svg>
      <span className="relative">{children}</span>
    </div>
  )
}
