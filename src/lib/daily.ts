import type { Exercise } from '../types'
import { DAILY_POOL } from '../data/daily'
import { addDays, dateStr, dayNumber, weekday } from './dates'

export type Band = 'easy' | 'medium' | 'hard'
export const BAND_LABEL: Record<Band, string> = { easy: 'Facile', medium: 'Intermédiaire', hard: 'Avancé' }

/** Band by weekday (0 = Sunday). 2 easy, 3 intermediate, 2 advanced per week. */
const WEEK: Band[] = ['easy', 'easy', 'medium', 'medium', 'hard', 'medium', 'hard']
const PER_WEEK: Record<Band, number> = { easy: 2, medium: 3, hard: 2 }

export const FIRST_DAY = '2026-01-01'

/**
 * Deterministic: the same date always gives the same challenge, on any device, offline.
 * The pool index advances once per occurrence of the band, so a challenge only repeats
 * after the whole pool of its band has been used.
 */
export function dailyFor(date: string): { ex: Exercise; band: Band } {
  const wd = weekday(date)
  const band = WEEK[wd]
  const occurrence = WEEK.slice(0, wd).filter((b) => b === band).length
  const weekNo = Math.floor((dayNumber(date) - wd + 4) / 7) // Sunday-based week counter
  const pool = DAILY_POOL[band]
  const idx = (((weekNo * PER_WEEK[band] + occurrence) % pool.length) + pool.length) % pool.length
  return { ex: pool[idx], band }
}

export function pastDays(count: number, from = dateStr()): string[] {
  const out: string[] = []
  for (let i = 0; i < count; i++) {
    const d = addDays(from, -i)
    if (d < FIRST_DAY) break
    out.push(d)
  }
  return out
}
