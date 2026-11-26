import type { Level } from '../types'
import type { AppState } from './store'
import { addDays, dateStr } from './dates'

export const BASE_XP: Record<Level, number> = { 1: 10, 2: 20, 3: 35, 4: 55, 5: 80 }

/** XP for a first successful solve. Hints and solution lower it: learning > copying. */
export function xpFor(level: Level, hints: number, solutionViewed: boolean, daily = false): number {
  let x = BASE_XP[level] * Math.max(0.55, 1 - 0.15 * hints)
  if (solutionViewed) x *= 0.25
  if (daily) x *= 1.5
  return Math.round(x)
}

/** Total XP needed to reach level L (L ≥ 1). */
export const xpForLevel = (L: number) => 50 * L * (L - 1)

export const LEVEL_TITLES = ['Curieux', 'Apprenti', 'Codeur', 'Logicien', 'Algorithmicien', 'Stratège', 'Expert', 'Maître']

export function levelInfo(xp: number) {
  let L = 1
  while (xp >= xpForLevel(L + 1)) L++
  const lo = xpForLevel(L)
  const hi = xpForLevel(L + 1)
  return {
    level: L,
    title: LEVEL_TITLES[Math.min(L - 1, LEVEL_TITLES.length - 1)],
    into: xp - lo,
    span: hi - lo,
    pct: Math.round(((xp - lo) / (hi - lo)) * 100),
  }
}

export function streakInfo(days: string[], today = dateStr()) {
  const set = new Set(days)
  let cur = 0
  let d = set.has(today) ? today : addDays(today, -1)
  while (set.has(d)) {
    cur++
    d = addDays(d, -1)
  }
  // best streak
  const sorted = [...set].sort()
  let best = 0
  let run = 0
  let prev = ''
  for (const s of sorted) {
    run = prev && addDays(prev, 1) === s ? run + 1 : 1
    best = Math.max(best, run)
    prev = s
  }
  return { current: cur, best, activeToday: set.has(today) }
}

export const solvedCount = (s: AppState) => Object.values(s.ex).filter((e) => e.solved).length
