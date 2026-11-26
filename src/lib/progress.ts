import type { Exercise } from '../types'
import type { TestResult } from '../engine/evaluate'
import { dateStr } from './dates'
import { dailyFor } from './daily'
import { ensureEx, update, type AppState } from './store'
import { xpFor } from './xp'
import { unlockNew } from './achievements'

export interface SubmitOutcome {
  ok: boolean
  passed: number
  total: number
  xpGained: number
  firstSolve: boolean
  newAchievements: string[]
  personalBest: string | null
}

/** Records a graded submission. `openedAt` is when the exercise page was opened (for timing). */
export function recordSubmission(ex: Exercise, code: string, results: TestResult[], openedAt: number): SubmitOutcome {
  const passed = results.filter((r) => r.passed).length
  const total = results.length
  const ok = passed === total && total > 0
  let outcome!: SubmitOutcome
  update((s: AppState) => {
    const p = ensureEx(s, ex.id)
    const ms = Math.min(Date.now() - openedAt, 3 * 3600 * 1000)
    p.submissions++
    if (!ok) p.fails++
    s.attempts.push({ ts: Date.now(), exId: ex.id, code, passed, total, ok, hints: p.hints, solutionSeen: p.solutionViewed, ms })
    // keep the code of the 8 latest attempts per exercise, drop code of older ones; cap the log
    const mine = s.attempts.filter((a) => a.exId === ex.id)
    mine.slice(0, -8).forEach((a) => (a.code = ''))
    if (s.attempts.length > 600) s.attempts.splice(0, s.attempts.length - 600)

    let xpGained = 0
    let firstSolve = false
    let personalBest: string | null = null
    if (ok) {
      const today = dateStr()
      if (!s.days.includes(today)) s.days.push(today)
      if (!p.solved) {
        firstSolve = true
        p.solved = true
        p.firstSolvedAt = Date.now()
        const isDailyToday = ex.daily && dailyFor(today).ex.id === ex.id
        xpGained = xpFor(ex.level, p.hints, p.solutionViewed, !!isDailyToday)
        p.xp = xpGained
        s.xp += xpGained
      } else {
        // retries: only personal bests are tracked, no XP farming
        if (p.bestMs === undefined || ms < p.bestMs) {
          if (p.bestMs !== undefined) personalBest = 'Nouveau record de vitesse !'
          p.bestMs = ms
        }
        if (p.bestHints === undefined || p.hints < p.bestHints) p.bestHints = p.hints
      }
      if (p.bestMs === undefined) p.bestMs = ms
      if (p.bestHints === undefined) p.bestHints = p.hints
      if (ex.daily) {
        const dk = dateStr()
        if (dailyFor(dk).ex.id === ex.id && !s.dailyDone[dk]) s.dailyDone[dk] = { exId: ex.id, ts: Date.now() }
      }
    }
    const newAchievements = unlockNew(s)
    outcome = { ok, passed, total, xpGained, firstSolve, newAchievements, personalBest }
  })
  return outcome
}

export function revealHint(exId: string, n: number) {
  update((s) => {
    const p = ensureEx(s, exId)
    if (n > p.hints) p.hints = n
  })
}
export function viewSolution(exId: string) {
  update((s) => {
    ensureEx(s, exId).solutionViewed = true
  })
}
export function toggleBookmark(exId: string) {
  update((s) => {
    const p = ensureEx(s, exId)
    p.bookmarked = !p.bookmarked
    unlockNew(s)
  })
}
export function saveDraft(exId: string, field: 'draftPy' | 'draftAlgo', value: string) {
  update((s) => {
    const p = ensureEx(s, exId)
    p[field] = value
    p.lastOpened = Date.now()
    if (field === 'draftAlgo') unlockNew(s)
  })
}
