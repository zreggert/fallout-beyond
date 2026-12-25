// Total XP needed to reach a level: 0 for level 1, 100 for level 2, 300 for level 3,
// 600 for level 4, and so on.
export function xpForLevel(level: number): number {
  return ((level * (level - 1)) / 2) * 100
}
