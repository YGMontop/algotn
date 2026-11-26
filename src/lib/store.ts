import { useSyncExternalStore } from 'react'

export interface Attempt {
  ts: number
  exId: string
  code: string
  passed: number
  total: number
  ok: boolean
  hints: number
  solutionSeen: boolean
  /** minutes spent since opening the exercise (capped) */
  ms: number
}

export interface ExProgress {
  solved: boolean
  firstSolvedAt?: number
  submissions: number
  fails: number
  /** how many hints (0-3) the student has revealed so far, across sessions */
  hints: number
  solutionViewed: boolean
  bookmarked: boolean
  bestMs?: number
  bestHints?: number
  xp: number
  draftPy?: string
  draftAlgo?: string
  lastOpened?: number
}

export interface ExamResult {
  ts: number
  title: string
  score: number // /20
  minutes: number
  used: number // minutes
  items: { id: string; chapter: string; level: number; passed: number; total: number }[]
}

export interface Settings {
  theme: 'dark' | 'light' | 'system'
  fontSize: number
  showAlgoByDefault: boolean
}

export interface AppState {
  v: 1
  startedAt: number
  ex: Record<string, ExProgress>
  attempts: Attempt[]
  xp: number
  days: string[]
  dailyDone: Record<string, { exId: string; ts: number }>
  achievements: Record<string, number>
  exams: ExamResult[]
  settings: Settings
}

const KEY = 'algotn:v1'

export const defaultState = (): AppState => ({
  v: 1,
  startedAt: Date.now(),
  ex: {},
  attempts: [],
  xp: 0,
  days: [],
  dailyDone: {},
  achievements: {},
  exams: [],
  settings: { theme: 'dark', fontSize: 14, showAlgoByDefault: false },
})

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return migrate(JSON.parse(raw))
  } catch {
    /* corrupted storage: start fresh */
  }
  return defaultState()
}

function migrate(s: any): AppState {
  const d = defaultState()
  return { ...d, ...s, settings: { ...d.settings, ...(s.settings ?? {}) } }
}

let state: AppState = load()
const listeners = new Set<() => void>()
let saveTimer: number | undefined

function persist() {
  clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch (e) {
      console.warn('Impossible de sauvegarder la progression', e)
    }
  }, 120)
}
window.addEventListener('beforeunload', () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
})

export const getState = () => state
export function update(fn: (s: AppState) => void) {
  const next: AppState = structuredClone(state)
  fn(next)
  state = next
  listeners.forEach((l) => l())
  persist()
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => void listeners.delete(l)
}
export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState)
}

export const exProgress = (s: AppState, id: string): ExProgress =>
  s.ex[id] ?? { solved: false, submissions: 0, fails: 0, hints: 0, solutionViewed: false, bookmarked: false, xp: 0 }

export function ensureEx(s: AppState, id: string): ExProgress {
  if (!s.ex[id]) s.ex[id] = exProgress(s, id)
  return s.ex[id]
}

/** Backup */
export function exportJson(): string {
  return JSON.stringify({ app: 'algotn', exportedAt: new Date().toISOString(), data: state }, null, 2)
}
export function importJson(text: string): { ok: boolean; error?: string } {
  try {
    const obj = JSON.parse(text)
    const data = obj?.app === 'algotn' ? obj.data : obj
    if (!data || data.v !== 1 || typeof data.ex !== 'object' || !Array.isArray(data.attempts))
      return { ok: false, error: "Ce fichier n'est pas une sauvegarde AlgoTN valide." }
    state = migrate(data)
    listeners.forEach((l) => l())
    persist()
    return { ok: true }
  } catch {
    return { ok: false, error: 'Fichier illisible (JSON invalide).' }
  }
}
export function resetAll() {
  state = defaultState()
  listeners.forEach((l) => l())
  persist()
}
