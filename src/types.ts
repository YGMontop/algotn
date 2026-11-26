export type Level = 1 | 2 | 3 | 4 | 5
/** The four ways of mastering a function / operation (see the brief). */
export type Skill = 'comprendre' | 'utiliser' | 'recoder' | 'combiner'

export const LEVEL_LABEL: Record<Level, string> = {
  1: 'Débutant',
  2: 'Facile',
  3: 'Intermédiaire',
  4: 'Avancé',
  5: 'Défi',
}
export const LEVEL_STAGE: Record<Level, string> = {
  1: 'Compréhension',
  2: 'Application',
  3: 'Combinaison',
  4: 'Résolution de problème',
  5: 'Défi',
}
export const SKILL_LABEL: Record<Skill, string> = {
  comprendre: 'Comprendre',
  utiliser: 'Utiliser',
  recoder: 'Recoder à la main',
  combiner: 'Combiner',
}

export interface Chapter {
  id: string
  num: number
  title: string
  summary: string
  /** lessons shown at the top of the chapter page (markdown-lite) */
  lesson: string
  /** pseudocode <-> python rows relevant to the chapter */
  pseudo?: [string, string][]
  /** not in the core programme (clearly marked in the UI) */
  extra?: boolean
}

export interface TestCase {
  input: string
  expected: string
  hidden: boolean
}

export interface Exercise {
  id: string
  chapter: string
  title: string
  level: Level
  skill: Skill
  concepts: string[]
  statement: string
  inputSpec: string
  outputSpec: string
  constraints: string[]
  tests: TestCase[]
  starter: string
  /** python appended after the student's code (function exercises) */
  harness?: string
  hints: [string, string, string]
  solution: string
  pseudo: string
  explanation: string
  /** material beyond the core programme */
  extra?: boolean
  minutes?: number
  /** daily challenge only */
  daily?: boolean
}

/** Compact authoring format (see src/data/ex.ts). */
export interface ExDef {
  id: string
  ch: string
  title: string
  lv: Level
  sk?: Skill
  c: string[]
  q: string
  in?: string
  out?: string
  k?: string[]
  /** [stdin lines separated by \n, expected stdout] */
  t: [string, string][]
  /** how many leading tests are shown as examples (default 2) */
  vis?: number
  start: string
  harness?: string
  h: [string, string, string]
  sol: string
  ps: string
  why: string
  extra?: boolean
  min?: number
}
