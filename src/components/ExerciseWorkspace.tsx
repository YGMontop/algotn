import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { LEVEL_LABEL, LEVEL_STAGE, SKILL_LABEL, type Exercise } from '../types'
import { CodeEditor } from './CodeEditor'
import { Md } from './Md'
import { runner, type RunResult } from '../engine/runner'
import { runTests, splitInputs, fullProgram, type TestResult } from '../engine/evaluate'
import { exProgress, useAppState } from '../lib/store'
import { recordSubmission, revealHint, saveDraft, toggleBookmark, viewSolution, type SubmitOutcome } from '../lib/progress'
import { ACHIEVEMENTS } from '../lib/achievements'
import { chapterById } from '../data/curriculum'
import { ALGO_TEMPLATE, PSEUDO_TABLE } from '../data/pseudocode'

type Right = 'enonce' | 'indices' | 'solution'
type Bottom = 'sortie' | 'tests' | 'historique'

const run = (code: string, inputs: string[], o: { echo: boolean; timeoutMs: number }) => runner.run(code, inputs, o)

export function EngineBadge() {
  const st = useSyncExternalStore(runner.subscribe, runner.getStatus)
  const map = {
    loading: ['Python se charge…', 'bg-warn'],
    ready: ['Python prêt', 'bg-ok'],
    running: ['Exécution…', 'bg-accent'],
    error: ['Python indisponible', 'bg-bad'],
  } as const
  const [label, dot] = map[st]
  return (
    <span className="chip" title={st === 'error' ? runner.loadError : 'Interpréteur Pyodide + NumPy, exécuté dans ton navigateur'}>
      <span className={`inline-block h-2 w-2 rounded-full ${dot}`} />
      {label}
    </span>
  )
}

export function ExerciseWorkspace({ ex, nextHref }: { ex: Exercise; nextHref?: string }) {
  const app = useAppState()
  const p = exProgress(app, ex.id)
  const openedAt = useRef(Date.now())
  const [code, setCode] = useState(p.draftPy ?? ex.starter)
  const [algo, setAlgo] = useState(p.draftAlgo ?? ALGO_TEMPLATE)
  const [mode, setMode] = useState<'python' | 'algo'>(app.settings.showAlgoByDefault ? 'algo' : 'python')
  const [input, setInput] = useState(ex.tests[0]?.input ?? '')
  const [out, setOut] = useState<RunResult | null>(null)
  const [results, setResults] = useState<TestResult[] | null>(null)
  const [outcome, setOutcome] = useState<SubmitOutcome | null>(null)
  const [busy, setBusy] = useState<null | 'run' | 'test'>(null)
  const [progress, setProgress] = useState('')
  const [right, setRight] = useState<Right>('enonce')
  const [bottom, setBottom] = useState<Bottom>('sortie')
  const codeRef = useRef(code)
  codeRef.current = code

  useEffect(() => {
    runner.start().catch(() => {})
  }, [])

  // debounced autosave of drafts
  useEffect(() => {
    if (code === (p.draftPy ?? ex.starter)) return
    const t = setTimeout(() => saveDraft(ex.id, 'draftPy', code), 700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])
  useEffect(() => {
    if (algo === (p.draftAlgo ?? ALGO_TEMPLATE)) return
    const t = setTimeout(() => saveDraft(ex.id, 'draftAlgo', algo), 700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [algo])

  const doRun = useCallback(async () => {
    if (busy) return
    setBusy('run')
    setBottom('sortie')
    const program = fullProgram(ex, codeRef.current)
    const r = await run(program, splitInputs(input), { echo: true, timeoutMs: 6000 })
    setOut(r)
    setBusy(null)
  }, [busy, ex, input])

  const doSubmit = useCallback(async () => {
    if (busy) return
    if (mode === 'algo') setMode('python')
    setBusy('test')
    setBottom('tests')
    setOutcome(null)
    setProgress('0/' + ex.tests.length)
    const res = await runTests(ex, codeRef.current, run, (d, t) => setProgress(`${d}/${t}`))
    setResults(res)
    setOutcome(recordSubmission(ex, codeRef.current, res, openedAt.current))
    setBusy(null)
  }, [busy, ex, mode])

  const errLine = out?.error && out.line && out.line <= code.split('\n').length ? out.line : null
  const firstFail = results?.find((r) => !r.passed && r.line && r.line <= code.split('\n').length)
  const editorErrLine = errLine ?? (bottom === 'tests' ? firstFail?.line ?? null : null)
  const editorErrMsg = out?.error ?? firstFail?.error ?? undefined

  const ch = ex.daily ? null : chapterById(ex.chapter)
  const attempts = app.attempts.filter((a) => a.exId === ex.id).slice().reverse()
  const lastCode = attempts.find((a) => a.code)?.code

  return (
    <div className="grid gap-4 lg:h-[calc(100vh-6.2rem)] lg:grid-cols-[minmax(320px,5fr)_7fr]">
      {/* ───────────── left: statement / hints / solution ───────────── */}
      <section className="card flex min-h-0 flex-col overflow-hidden">
        <div className="flex gap-1 border-b border-line px-2 pt-2" role="tablist">
          {(
            [
              ['enonce', 'Énoncé'],
              ['indices', `Indices ${p.hints}/3`],
              ['solution', 'Solution'],
            ] as [Right, string][]
          ).map(([k, l]) => (
            <button
              key={k}
              role="tab"
              aria-selected={right === k}
              onClick={() => setRight(k)}
              className={`rounded-t-md px-3 py-2 text-sm font-medium ${right === k ? 'border-b-2 border-accent text-text' : 'text-muted hover:text-text'}`}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="min-h-0 flex-1 overflow-auto p-4 fade-in" key={right}>
          {right === 'enonce' && (
            <div className="space-y-4">
              <div>
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-semibold tracking-tight">{ex.title}</h1>
                  <button
                    className="btn btn-ghost !px-2"
                    onClick={() => toggleBookmark(ex.id)}
                    aria-pressed={p.bookmarked}
                    title={p.bookmarked ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                  >
                    <span className={p.bookmarked ? 'text-warn' : 'text-muted'}>{p.bookmarked ? '★' : '☆'}</span>
                  </button>
                  {p.solved && <span className="chip !text-ok">✓ Réussi</span>}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className={`chip lv-${ex.level}`}>
                    Niv. {ex.level} · {LEVEL_LABEL[ex.level]}
                  </span>
                  <span className="chip">{LEVEL_STAGE[ex.level]}</span>
                  <span className="chip">{SKILL_LABEL[ex.skill]}</span>
                  <span className="chip">≈ {ex.minutes} min</span>
                  {ex.extra && <span className="chip !text-warn" title="Hors du cœur du programme de 3ème Info">Matière complémentaire</span>}
                  {ch && (
                    <Link to={`/learn/${ch.id}`} className="chip hover:border-muted">
                      Ch. {ch.num} · {ch.title}
                    </Link>
                  )}
                </div>
              </div>
              <Md text={ex.statement} />
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="label mb-1">Entrée</dt>
                  <dd className="text-muted">{ex.inputSpec}</dd>
                </div>
                <div>
                  <dt className="label mb-1">Sortie</dt>
                  <dd className="text-muted">{ex.outputSpec}</dd>
                </div>
              </dl>
              {ex.constraints.length > 0 && (
                <div>
                  <div className="label mb-1">Contraintes</div>
                  <ul className="list-disc pl-5 text-sm text-muted">{ex.constraints.map((c) => <li key={c}>{c}</li>)}</ul>
                </div>
              )}
              <div>
                <div className="label mb-2">Exemples</div>
                <div className="space-y-3">
                  {ex.tests.filter((t) => !t.hidden).map((t, i) => (
                    <div key={i} className="grid gap-2 sm:grid-cols-2">
                      <div>
                        <div className="mb-1 text-xs text-muted">Entrée</div>
                        <pre className="code !p-2">{t.input === '' ? '(aucune)' : t.input}</pre>
                      </div>
                      <div>
                        <div className="mb-1 text-xs text-muted">Sortie attendue</div>
                        <pre className="code !p-2">{t.expected === '' ? '(rien)' : t.expected}</pre>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ex.concepts.map((c) => (
                  <span key={c} className="chip">#{c}</span>
                ))}
              </div>
              <p className="text-xs text-muted">
                {ex.tests.length} tests au total, dont {ex.tests.filter((t) => t.hidden).length} cachés dans l'interface (tout fonctionne localement : ils restent cependant lisibles dans le code de l'appli — ne triche pas, c'est ta progression).
              </p>
            </div>
          )}

          {right === 'indices' && (
            <div className="space-y-3">
              <p className="text-sm text-muted">Révèle les indices un par un : plus tu en utilises, moins l'exercice rapporte d'XP.</p>
              {ex.hints.map((h, i) => {
                const shown = i < p.hints
                const next = i === p.hints
                return (
                  <div key={i} className="card !bg-panel2 p-3">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="label">
                        Indice {i + 1} · {['un petit coup de pouce', 'la structure à utiliser', "l'approche générale"][i]}
                      </span>
                    </div>
                    {shown ? (
                      <Md text={h} className="text-sm" />
                    ) : (
                      <button className="btn" disabled={!next} onClick={() => revealHint(ex.id, i + 1)}>
                        {next ? 'Révéler cet indice' : 'Verrouillé (révèle le précédent)'}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {right === 'solution' && (
            <div className="space-y-4">
              {!p.solutionViewed ? (
                <div className="card !bg-panel2 p-4 text-sm">
                  <p className="mb-3">
                    Avant de regarder, as-tu essayé les trois indices ? {p.solved ? "Tu as déjà réussi cet exercice : tu peux comparer ta méthode." : "Voir la solution avant d'avoir réussi divise l'XP gagné par 4."}
                  </p>
                  <button
                    className="btn"
                    onClick={() => {
                      if (p.solved || window.confirm("Afficher la solution ? L'XP de cet exercice sera très réduit si tu le réussis ensuite.")) viewSolution(ex.id)
                    }}
                  >
                    Afficher la solution
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <div className="label mb-1">Solution en pseudo-code</div>
                    <pre className="code">{ex.pseudo}</pre>
                  </div>
                  <div>
                    <div className="label mb-1">Solution en Python</div>
                    <pre className="code">{ex.solution}</pre>
                  </div>
                  <div>
                    <div className="label mb-1">Explication</div>
                    <Md text={ex.explanation} className="text-sm" />
                  </div>
                  {(lastCode || p.draftAlgo) && (
                    <div>
                      <div className="label mb-1">Compare avec ta version</div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <div>
                          <div className="mb-1 text-xs text-muted">Ta dernière soumission</div>
                          <pre className="code">{lastCode ?? '(aucune soumission)'}</pre>
                        </div>
                        <div>
                          <div className="mb-1 text-xs text-muted">Solution officielle</div>
                          <pre className="code">{ex.solution}</pre>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ───────────── right: editor + console ───────────── */}
      <section className="flex min-h-0 flex-col gap-3">
        <div className="card flex min-h-[340px] flex-1 flex-col overflow-hidden lg:min-h-0">
          <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
            <div className="inline-flex rounded-lg border border-line p-0.5" role="group" aria-label="Mode de rédaction">
              {(
                [
                  ['python', 'Python'],
                  ['algo', 'Algorithme'],
                ] as const
              ).map(([k, l]) => (
                <button
                  key={k}
                  onClick={() => setMode(k)}
                  aria-pressed={mode === k}
                  className={`rounded-md px-3 py-1 text-sm ${mode === k ? 'bg-panel2 font-semibold' : 'text-muted'}`}
                >
                  {l}
                </button>
              ))}
            </div>
            <EngineBadge />
            <div className="ml-auto flex flex-wrap gap-2">
              <button
                className="btn btn-ghost"
                onClick={() => {
                  if (mode === 'python') {
                    if (code === ex.starter || window.confirm('Remettre le code de départ ? Ton code actuel sera perdu.')) setCode(ex.starter)
                  } else if (window.confirm('Effacer ton pseudo-code ?')) setAlgo(ALGO_TEMPLATE)
                }}
              >
                Réinitialiser
              </button>
              <button className="btn" onClick={doRun} disabled={!!busy || mode === 'algo'} title="Ctrl + Entrée">
                ▶ Exécuter
              </button>
              <button className="btn btn-primary" onClick={doSubmit} disabled={!!busy} title="Ctrl + Maj + Entrée">
                {busy === 'test' ? `Test ${progress}…` : 'Soumettre'}
              </button>
            </div>
          </div>
          <div className="min-h-0 flex-1">
            {mode === 'python' ? (
              <CodeEditor
                value={code}
                onChange={setCode}
                onRun={doRun}
                onSubmit={doSubmit}
                errorLine={editorErrLine}
                errorMsg={editorErrMsg}
                fontSize={app.settings.fontSize}
                docKey={ex.id}
              />
            ) : (
              <div className="flex h-full min-h-[300px] flex-col lg:min-h-0 lg:flex-row">
                <textarea
                  value={algo}
                  onChange={(e) => setAlgo(e.target.value)}
                  spellCheck={false}
                  aria-label="Pseudo-code"
                  className="mono h-full min-h-[240px] flex-1 resize-none bg-panel p-3 text-sm leading-6 outline-none"
                  style={{ fontSize: app.settings.fontSize }}
                />
                <div className="max-h-56 overflow-auto border-t border-line bg-panel2 p-3 text-xs lg:max-h-none lg:w-72 lg:border-l lg:border-t-0">
                  <p className="mb-2 text-muted">
                    Le pseudo-code est enregistré mais <strong>n'est pas exécuté</strong> : la plateforme ne traduit pas automatiquement vers Python. Écris ta réponse ici, puis passe en mode Python pour la tester.
                  </p>
                  <table className="w-full">
                    <tbody>
                      {PSEUDO_TABLE.map((r) => (
                        <tr key={r.algo} className="border-t border-line align-top">
                          <td className="py-1 pr-2 text-muted">{r.algo}</td>
                          <td className="mono py-1">{r.py}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card flex h-[300px] shrink-0 flex-col overflow-hidden lg:h-[38%]">
          <div className="flex items-center gap-1 border-b border-line px-2 pt-1" role="tablist">
            {(
              [
                ['sortie', 'Entrée / Sortie'],
                ['tests', results ? `Tests ${results.filter((r) => r.passed).length}/${results.length}` : 'Tests'],
                ['historique', `Historique (${attempts.length})`],
              ] as [Bottom, string][]
            ).map(([k, l]) => (
              <button
                key={k}
                role="tab"
                aria-selected={bottom === k}
                onClick={() => setBottom(k)}
                className={`rounded-t-md px-3 py-1.5 text-sm font-medium ${bottom === k ? 'border-b-2 border-accent' : 'text-muted hover:text-text'}`}
              >
                {l}
              </button>
            ))}
            {bottom === 'sortie' && (
              <button className="btn btn-ghost ml-auto !py-1" onClick={() => setOut(null)}>
                Effacer la sortie
              </button>
            )}
          </div>
          <div className="min-h-0 flex-1 overflow-auto p-3 text-sm">
            {bottom === 'sortie' && (
              <div className="grid h-full gap-3 sm:grid-cols-[minmax(120px,1fr)_2fr]">
                <label className="flex min-h-[80px] flex-col">
                  <span className="label mb-1">Entrée (une valeur par ligne pour input())</span>
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    spellCheck={false}
                    className="input mono min-h-0 flex-1 resize-none"
                    placeholder="ex. 10"
                  />
                </label>
                <div className="flex min-h-[80px] flex-col">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="label">Sortie</span>
                    {out && <span className="text-xs text-muted">{out.timeMs < 1000 ? Math.round(out.timeMs) + ' ms' : (out.timeMs / 1000).toFixed(2) + ' s'}</span>}
                  </div>
                  <pre className="code min-h-0 flex-1 !whitespace-pre-wrap">
                    {out ? (
                      <>
                        {out.stdout}
                        {out.error && <span className="text-bad">{out.stdout && !out.stdout.endsWith('\n') ? '\n' : ''}{out.line ? `Ligne ${out.line} — ` : ''}{out.error}</span>}
                        {!out.stdout && !out.error && <span className="text-muted">(aucune sortie)</span>}
                      </>
                    ) : (
                      <span className="text-muted">Appuie sur Exécuter (Ctrl + Entrée).{ex.harness ? ' La plateforme appelle ta fonction avec l\'entrée ci-contre.' : ''}</span>
                    )}
                  </pre>
                </div>
              </div>
            )}

            {bottom === 'tests' && (
              <TestsPanel results={results} outcome={outcome} busy={busy === 'test'} nextHref={nextHref} exId={ex.id} />
            )}

            {bottom === 'historique' &&
              (attempts.length === 0 ? (
                <p className="text-muted">Aucune soumission pour l'instant.</p>
              ) : (
                <ul className="space-y-2">
                  {attempts.map((a) => (
                    <li key={a.ts} className="card !bg-panel2 p-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={a.ok ? 'text-ok' : 'text-bad'}>{a.ok ? '✓' : '✗'} {a.passed}/{a.total}</span>
                        <span className="text-xs text-muted">{new Date(a.ts).toLocaleString('fr-FR')}</span>
                        {a.hints > 0 && <span className="chip">{a.hints} indice{a.hints > 1 ? 's' : ''}</span>}
                        {a.code ? (
                          <button className="btn btn-ghost ml-auto !py-0.5" onClick={() => { setMode('python'); setCode(a.code) }}>
                            Restaurer ce code
                          </button>
                        ) : (
                          <span className="ml-auto text-xs text-muted">code ancien non conservé</span>
                        )}
                      </div>
                      {a.code && (
                        <details className="mt-1">
                          <summary className="cursor-pointer text-xs text-muted">Voir le code</summary>
                          <pre className="code mt-1">{a.code}</pre>
                        </details>
                      )}
                    </li>
                  ))}
                </ul>
              ))}
          </div>
        </div>
      </section>
    </div>
  )
}

function TestsPanel({ results, outcome, busy, nextHref, exId }: { results: TestResult[] | null; outcome: SubmitOutcome | null; busy: boolean; nextHref?: string; exId: string }) {
  if (busy) return <p className="text-muted">Exécution des tests…</p>
  if (!results) return <p className="text-muted">Clique sur « Soumettre » pour lancer tous les tests. Ctrl + Maj + Entrée.</p>
  const pass = results.filter((r) => r.passed).length
  const allOk = pass === results.length
  return (
    <div className="space-y-3">
      <div className={`card p-3 ${allOk ? '!border-ok' : ''}`}>
        <div className="flex flex-wrap items-center gap-3">
          <strong className={allOk ? 'text-ok' : 'text-bad'}>{allOk ? '✓ Tous les tests sont réussis' : `${pass}/${results.length} tests réussis`}</strong>
          {outcome && outcome.xpGained > 0 && <span className="chip !text-accent">+{outcome.xpGained} XP</span>}
          {outcome?.personalBest && <span className="chip !text-warn">{outcome.personalBest}</span>}
          {outcome?.firstSolve === false && allOk && <span className="chip">déjà réussi — pas d'XP supplémentaire</span>}
          {allOk && nextHref && (
            <Link to={nextHref} className="btn btn-primary ml-auto">
              Exercice suivant →
            </Link>
          )}
        </div>
        {outcome && outcome.newAchievements.length > 0 && (
          <div className="mt-2 text-sm">
            🏆 Succès débloqué{outcome.newAchievements.length > 1 ? 's' : ''} :{' '}
            {outcome.newAchievements.map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.title).join(', ')}
          </div>
        )}
        {allOk && <p className="mt-2 text-xs text-muted">Pense à comparer avec la solution officielle (onglet Solution) pour voir une autre façon de faire.</p>}
      </div>
      <ul className="space-y-2" data-exid={exId}>
        {results.map((r) => (
          <li key={r.index} className={`card !bg-panel2 p-2.5 ${r.passed ? '' : '!border-bad/60'}`}>
            <div className="flex items-center gap-2">
              <span className={r.passed ? 'text-ok' : 'text-bad'}>{r.passed ? '✓' : '✗'}</span>
              <span className="font-medium">Test {r.index + 1}</span>
              <span className="chip">{r.hidden ? 'caché' : 'exemple'}</span>
              <span className="ml-auto text-xs text-muted">{Math.round(r.timeMs)} ms</span>
            </div>
            {!r.passed && (
              <div className="mt-2 space-y-2">
                <p className="text-sm text-warn">💡 {r.diag}</p>
                {!r.hidden ? (
                  <div className="grid gap-2 sm:grid-cols-3">
                    <Block title="Entrée" text={r.input === '' ? '(aucune)' : r.input} />
                    <Block title="Attendu" text={r.expected === '' ? '(rien)' : r.expected} />
                    <Block title="Obtenu" text={r.error ? (r.actual ? r.actual + '\n' : '') + (r.line ? `Ligne ${r.line} : ` : '') + r.error : r.actual === '' ? '(rien)' : r.actual} bad />
                  </div>
                ) : (
                  <p className="text-xs text-muted">Test caché : l'entrée n'est pas montrée. Teste ton programme avec d'autres valeurs (0, 1, un seul élément, valeurs négatives…) dans le panneau Entrée.</p>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Block({ title, text, bad }: { title: string; text: string; bad?: boolean }) {
  return (
    <div>
      <div className="mb-0.5 text-xs text-muted">{title}</div>
      <pre className={`code !p-2 ${bad ? '!text-bad' : ''}`}>{text}</pre>
    </div>
  )
}
