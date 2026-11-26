import type { Exercise } from '../types'

export interface TestResult {
  index: number
  hidden: boolean
  passed: boolean
  input: string
  expected: string
  actual: string
  error: string | null
  line: number | null
  timeMs: number
  diag: string
}

export interface RunLike {
  stdout: string
  error: string | null
  line: number | null
  timeMs: number
  timedOut?: boolean
}
export type RunFn = (code: string, inputs: string[], opts: { echo: boolean; timeoutMs: number }) => Promise<RunLike>

export function splitInputs(s: string): string[] {
  if (s === '') return []
  return s.split('\n')
}

/** Compare outputs line by line, ignoring trailing spaces and trailing blank lines. */
export function normalize(s: string): string[] {
  const lines = s.replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, ''))
  while (lines.length && lines[lines.length - 1] === '') lines.pop()
  return lines
}

export function sameOutput(a: string, b: string): boolean {
  const x = normalize(a)
  const y = normalize(b)
  return x.length === y.length && x.every((l, i) => l === y[i])
}

/** A hint about *what* is wrong, never the solution itself. */
export function diagnose(expected: string, actual: string, error: string | null, timedOut?: boolean): string {
  if (timedOut) return "Ton programme n'a pas terminé à temps : cherche une boucle infinie (condition qui ne change jamais ?)."
  if (error) return explainError(error)
  const e = normalize(expected)
  const a = normalize(actual)
  if (a.length === 0) return "Ton programme n'affiche rien : as-tu oublié le print() (Écrire) ?"
  if (a.length < e.length) return `Il manque des lignes : ${e.length} attendues, ${a.length} affichées.`
  if (a.length > e.length) return `Trop de lignes : ${e.length} attendues, ${a.length} affichées. Enlève les affichages de débogage.`
  const i = a.findIndex((l, k) => l !== e[k])
  const la = a[i]
  const le = e[i]
  if (la.replace(/\s/g, '').toLowerCase() === le.replace(/\s/g, '').toLowerCase())
    return `Ligne ${i + 1} : le contenu est bon mais pas la mise en forme (espaces ou majuscules). Compare caractère par caractère.`
  const na = Number(la)
  const ne = Number(le)
  if (la !== '' && le !== '' && !isNaN(na) && !isNaN(ne)) {
    if (Math.abs(na - ne) === 1) return `Ligne ${i + 1} : valeur numérique à 1 près — pense à une erreur de bornes (début/fin de boucle, < ou <=).`
    if (Number.isInteger(ne) && !Number.isInteger(na)) return `Ligne ${i + 1} : tu obtiens un nombre à virgule alors qu'un entier est attendu (division // ou int() ?).`
    return `Ligne ${i + 1} : la valeur numérique est fausse. Fais tourner l'algorithme à la main sur cette entrée.`
  }
  return `Ligne ${i + 1} : le résultat diffère de l'attendu.`
}

const ERR_HELP: [RegExp, string][] = [
  [/IndentationError/, "Problème d'indentation : les instructions d'un bloc doivent être décalées de la même manière."],
  [/SyntaxError/, 'Erreur de syntaxe : vérifie les « : », les parenthèses et les guillemets.'],
  [/NameError/, "Nom inconnu : variable non initialisée, faute de frappe, ou oubli d'un import (from numpy import *)."],
  [/TypeError/, "Types incompatibles : pense à convertir avec int(), float() ou str()."],
  [/IndexError/, "Indice hors du tableau : les indices vont de 0 à len(T)-1."],
  [/ZeroDivisionError/, 'Division par zéro : vérifie le diviseur avant de diviser.'],
  [/ValueError/, "Valeur invalide pour la conversion (int(), float()...) ou mauvaise forme de données."],
  [/EOFError/, "Plus de valeur à lire : ton programme appelle input() plus de fois que prévu."],
  [/RecursionError/, 'Récursion infinie : il manque un cas d\'arrêt.'],
]
function explainError(err: string): string {
  for (const [re, msg] of ERR_HELP) if (re.test(err)) return `${err} — ${msg}`
  return err
}
export { explainError }

export function fullProgram(ex: Exercise, code: string): string {
  return ex.harness ? code.replace(/\s+$/, '') + '\n\n' + ex.harness + '\n' : code
}

/** Runs every test case (visible and hidden) and returns detailed results. */
export async function runTests(
  ex: Exercise,
  code: string,
  run: RunFn,
  onProgress?: (done: number, total: number) => void,
): Promise<TestResult[]> {
  const prog = fullProgram(ex, code)
  const out: TestResult[] = []
  for (let i = 0; i < ex.tests.length; i++) {
    const t = ex.tests[i]
    const r = await run(prog, splitInputs(t.input), { echo: false, timeoutMs: 4000 })
    const passed = !r.error && sameOutput(r.stdout, t.expected)
    out.push({
      index: i,
      hidden: t.hidden,
      passed,
      input: t.input,
      expected: t.expected,
      actual: r.stdout,
      error: r.error,
      line: r.line,
      timeMs: r.timeMs,
      diag: passed ? '' : diagnose(t.expected, r.stdout, r.error, r.timedOut),
    })
    onProgress?.(i + 1, ex.tests.length)
    if (r.timedOut) {
      // remaining tests would each burn the full timeout; mark them as skipped
      for (let j = i + 1; j < ex.tests.length; j++)
        out.push({ index: j, hidden: ex.tests[j].hidden, passed: false, input: ex.tests[j].input, expected: ex.tests[j].expected, actual: '', error: 'Non exécuté (temps limite dépassé plus haut)', line: null, timeMs: 0, diag: 'Non exécuté.' })
      break
    }
  }
  return out
}
