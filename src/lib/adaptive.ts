import type { Exercise, Level } from '../types'
import { EXERCISES, ALL_EXERCISES } from '../data/exercises'
import { CHAPTERS, PARTS } from '../data/curriculum'
import { exProgress, type AppState } from './store'

const WEIGHT: Record<Level, number> = { 1: 1, 2: 2, 3: 3, 4: 5, 5: 7 }

export interface ConceptStat {
  concept: string
  total: number
  tried: number
  solved: number
  submissions: number
  fails: number
  failRate: number
  avgHints: number
  maxLevelSolved: number
  /** 0-100 */
  mastery: number
  /** which stage of understanding the student reached */
  stage: 'nouveau' | 'comprend' | 'applique' | 'résout des problèmes'
  weak: boolean
  strong: boolean
}

const solvedMult = (hints: number, viewed: boolean) => (viewed ? 0.3 : Math.max(0.5, 1 - 0.15 * hints))

/** Per-concept analysis, computed locally from the exercises the student has tried. */
export function conceptStats(s: AppState): ConceptStat[] {
  const map = new Map<string, Exercise[]>()
  for (const e of ALL_EXERCISES) for (const c of e.concepts) (map.get(c) ?? map.set(c, []).get(c)!).push(e)
  const out: ConceptStat[] = []
  for (const [concept, list] of map) {
    let tried = 0, solved = 0, subs = 0, fails = 0, hintSum = 0, maxLv = 0
    let gained = 0
    let possible = 0
    for (const e of list) {
      const p = exProgress(s, e.id)
      possible += WEIGHT[e.level]
      if (p.submissions > 0 || p.hints > 0) tried++
      subs += p.submissions
      fails += p.fails
      if (p.solved) {
        solved++
        hintSum += p.hints
        maxLv = Math.max(maxLv, e.level)
        gained += WEIGHT[e.level] * solvedMult(p.hints, p.solutionViewed)
      }
    }
    const failRate = subs ? fails / subs : 0
    const avgHints = solved ? hintSum / solved : 0
    const mastery = Math.round((gained / possible) * 100)
    const stage = maxLv >= 4 ? 'résout des problèmes' : maxLv === 3 ? 'applique' : maxLv >= 1 ? 'comprend' : 'nouveau'
    out.push({
      concept, total: list.length, tried, solved, submissions: subs, fails, failRate, avgHints, maxLevelSolved: maxLv, mastery, stage,
      weak: subs >= 3 && (failRate >= 0.5 || (solved >= 1 && avgHints >= 1.8)),
      strong: solved >= 2 && failRate <= 0.35 && avgHints <= 1,
    })
  }
  return out
}

export interface ChapterStat {
  id: string
  solved: number
  total: number
  mastery: number
}
export function chapterStats(s: AppState): ChapterStat[] {
  return CHAPTERS.map((c) => {
    const list = EXERCISES.filter((e) => e.chapter === c.id)
    let gained = 0, possible = 0, solved = 0
    for (const e of list) {
      const p = exProgress(s, e.id)
      possible += WEIGHT[e.level]
      if (p.solved) {
        solved++
        gained += WEIGHT[e.level] * solvedMult(p.hints, p.solutionViewed)
      }
    }
    return { id: c.id, solved, total: list.length, mastery: possible ? Math.round((gained / possible) * 100) : 0 }
  })
}

/** Average level of the last solves → "current level" used to pick appropriate exercises. */
export function currentLevel(s: AppState): Level {
  const solves = Object.entries(s.ex)
    .filter(([, p]) => p.solved && p.firstSolvedAt)
    .sort((a, b) => (b[1].firstSolvedAt ?? 0) - (a[1].firstSolvedAt ?? 0))
    .slice(0, 8)
    .map(([id]) => ALL_EXERCISES.find((e) => e.id === id)?.level ?? 1)
  if (!solves.length) return 1
  const avg = solves.reduce((a, b) => a + b, 0) / solves.length
  return Math.min(5, Math.max(1, Math.round(avg))) as Level
}

export interface Recommendation {
  ex: Exercise
  reason: string
  kind: 'consolider' | 'progresser' | 'mixte' | 'suite'
}

const chapterOrder = new Map(PARTS.flatMap((p) => p.chapters).map((c, i) => [c, i]))
const byCurriculum = (a: Exercise, b: Exercise) =>
  (chapterOrder.get(a.chapter) ?? 99) - (chapterOrder.get(b.chapter) ?? 99) || a.level - b.level

export function recommend(s: AppState, max = 4): Recommendation[] {
  const stats = conceptStats(s)
  const recs: Recommendation[] = []
  const used = new Set<string>()
  const push = (r: Recommendation) => {
    if (!used.has(r.ex.id) && recs.length < max) {
      used.add(r.ex.id)
      recs.push(r)
    }
  }
  const unsolved = (e: Exercise) => !exProgress(s, e.id).solved
  const pool = EXERCISES.filter(unsolved)

  // 1. Weak concepts → easier exercise on the same concept
  const weak = stats.filter((c) => c.weak).sort((a, b) => b.failRate - a.failRate).slice(0, 2)
  for (const w of weak) {
    const cand = pool
      .filter((e) => e.concepts.includes(w.concept) && e.level <= Math.max(2, w.maxLevelSolved + 1))
      .sort((a, b) => a.level - b.level)[0]
    if (cand) push({ ex: cand, kind: 'consolider', reason: `Tu bloques souvent sur « ${w.concept} » (${Math.round(w.failRate * 100)} % d'échecs) : un exercice pour consolider.` })
  }
  // 2. Strong concepts → harder exercise
  const strong = stats.filter((c) => c.strong).sort((a, b) => b.mastery - a.mastery).slice(0, 2)
  for (const st of strong) {
    const cand = pool
      .filter((e) => e.concepts.includes(st.concept) && e.level > st.maxLevelSolved)
      .sort((a, b) => a.level - b.level)[0]
    if (cand) push({ ex: cand, kind: 'progresser', reason: `Tu maîtrises « ${st.concept} » : passe à un niveau au-dessus.` })
  }
  // 3. Strong across several chapters → mixed challenge
  const strongChapters = chapterStats(s).filter((c) => c.solved >= 2 && c.mastery >= 50)
  if (strongChapters.length >= 3) {
    const done = new Set(strongChapters.map((c) => c.id))
    const cand = pool
      .filter((e) => e.level >= 4 && new Set(e.concepts).size >= 3)
      .sort((a, b) => Number(done.has(b.chapter)) - Number(done.has(a.chapter)))[0]
    if (cand) push({ ex: cand, kind: 'mixte', reason: 'Bon niveau dans plusieurs chapitres : un problème qui mélange plusieurs notions.' })
  }
  // 4. Fallback: continue the curriculum
  for (const e of [...pool].sort(byCurriculum)) {
    if (recs.length >= max) break
    push({ ex: e, kind: 'suite', reason: `Suite du programme : ${CHAPTERS.find((c) => c.id === e.chapter)?.title}.` })
  }
  return recs
}

/** Random exercise appropriate to the student's current level (prefers unsolved ones). */
export function randomExercise(s: AppState, rnd: () => number = Math.random): Exercise | undefined {
  const lv = currentLevel(s)
  const near = EXERCISES.filter((e) => e.level >= lv && e.level <= Math.min(5, lv + 1))
  const fresh = near.filter((e) => !exProgress(s, e.id).solved)
  const list = fresh.length ? fresh : near.length ? near : EXERCISES
  return list[Math.floor(rnd() * list.length)]
}
