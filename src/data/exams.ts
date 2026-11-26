import type { Exercise } from '../types'
import { EXERCISES, exerciseById } from './exercises'

export interface ExamTemplate {
  id: string
  title: string
  desc: string
  minutes: number
  ids: string[]
}

/**
 * Practice sessions in the *style* of 3ème Info algorithmic exercises
 * (progressive difficulty, mixed chapters). They are NOT official exam papers.
 */
export const EXAM_TEMPLATES: ExamTemplate[] = [
  {
    id: 'ex-bases', title: 'Séance 1 — Bases et boucles', minutes: 60,
    desc: 'Conditions, boucles Pour et Tant Que, compteurs et motifs.',
    ids: ['cond-3', 'while-3', 'cnt-5', 'nest-4'],
  },
  {
    id: 'ex-tableaux', title: 'Séance 2 — Tableaux', minutes: 75,
    desc: 'Parcours, recherche, tri et inversion de tableaux NumPy.',
    ids: ['trav-2', 'find-2', 'sorts-2', 'trav-6', 'mat-5'],
  },
  {
    id: 'ex-soussprog', title: 'Séance 3 — Sous-programmes et chaînes', minutes: 75,
    desc: 'Fonctions, procédures, chaînes de caractères et algorithmes classiques.',
    ids: ['fn-4', 'par-2', 'str-5', 'math-3', 'str-6'],
  },
  {
    id: 'ex-mixte', title: 'Séance 4 — Mixte (progressive)', minutes: 90,
    desc: 'Un exercice par grand thème, du plus simple au plus difficile.',
    ids: ['cnt-4', 'find-1', 'proc-5', 'math-5', 'tre-4'],
  },
]

/** Pseudo-random but seedable, so a generated exam can be reproduced. */
function mulberry(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Builds a random mixed session: levels 2,3,3,4,5 from different chapters. */
export function randomExam(seed = Date.now()): ExamTemplate {
  const rnd = mulberry(seed)
  const levels = [2, 3, 3, 4, 5]
  const usedCh = new Set<string>()
  const ids: string[] = []
  for (const lv of levels) {
    let pool = EXERCISES.filter((e) => e.level === lv && !e.extra && !usedCh.has(e.chapter) && !ids.includes(e.id))
    if (!pool.length) pool = EXERCISES.filter((e) => e.level === lv && !ids.includes(e.id))
    const pick = pool[Math.floor(rnd() * pool.length)]
    if (pick) {
      ids.push(pick.id)
      usedCh.add(pick.chapter)
    }
  }
  return { id: 'ex-random', title: 'Séance aléatoire', minutes: 90, desc: 'Cinq exercices tirés au hasard, de plus en plus difficiles.', ids }
}

export const examExercises = (t: ExamTemplate): Exercise[] => t.ids.map((i) => exerciseById(i)!).filter(Boolean)

/** Points per exercise: heavier for harder exercises, normalised to 20. */
export function examPoints(exs: Exercise[]): number[] {
  const w = exs.map((e) => [1, 2, 3, 5, 7][e.level - 1])
  const tot = w.reduce((a, b) => a + b, 0)
  return w.map((x) => (x / tot) * 20)
}
