import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { EXAM_TEMPLATES, examExercises, examPoints, randomExam, type ExamTemplate } from '../data/exams'
import { chapterById } from '../data/curriculum'
import { CodeEditor } from '../components/CodeEditor'
import { EngineBadge } from '../components/ExerciseWorkspace'
import { Md } from '../components/Md'
import { LevelChip, PageTitle, Bar } from '../components/ui'
import { runner } from '../engine/runner'
import { runTests, splitInputs, fullProgram, type TestResult } from '../engine/evaluate'
import { recordSubmission } from '../lib/progress'
import { update, useAppState } from '../lib/store'
import { unlockNew } from '../lib/achievements'

const KEY = 'algotn:exam-session'
interface Session { tpl: ExamTemplate; startedAt: number; codes: Record<string, string> }
interface Graded { id: string; title: string; level: number; chapter: string; passed: number; total: number; pts: number; got: number; code: string; results: TestResult[] }

const loadSession = (): Session | null => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}
const run = (code: string, inputs: string[], o: { echo: boolean; timeoutMs: number }) => runner.run(code, inputs, o)

export function ExamPage() {
  const [session, setSession] = useState<Session | null>(loadSession)
  const [graded, setGraded] = useState<{ items: Graded[]; score: number; usedMin: number; tpl: ExamTemplate } | null>(null)
  const [grading, setGrading] = useState(false)

  const start = (tpl: ExamTemplate) => {
    const s: Session = { tpl, startedAt: Date.now(), codes: {} }
    localStorage.setItem(KEY, JSON.stringify(s))
    setGraded(null)
    setSession(s)
  }
  const saveCodes = (codes: Record<string, string>) => {
    if (!session) return
    const s = { ...session, codes }
    localStorage.setItem(KEY, JSON.stringify(s))
  }

  const finish = useCallback(async () => {
    if (!session) return
    setGrading(true)
    const exs = examExercises(session.tpl)
    const pts = examPoints(exs)
    const items: Graded[] = []
    for (let i = 0; i < exs.length; i++) {
      const ex = exs[i]
      const code = session.codes[ex.id] ?? ex.starter
      const results = await runTests(ex, code, run)
      const passed = results.filter((r) => r.passed).length
      recordSubmission(ex, code, results, session.startedAt)
      items.push({ id: ex.id, title: ex.title, level: ex.level, chapter: ex.chapter, passed, total: results.length, pts: pts[i], got: (pts[i] * passed) / Math.max(1, results.length), code, results })
    }
    const score = Math.round(items.reduce((a, b) => a + b.got, 0) * 10) / 10
    const usedMin = Math.round((Date.now() - session.startedAt) / 60000)
    update((s) => {
      s.exams.push({ ts: Date.now(), title: session.tpl.title, score, minutes: session.tpl.minutes, used: usedMin, items: items.map((x) => ({ id: x.id, chapter: x.chapter, level: x.level, passed: x.passed, total: x.total })) })
      unlockNew(s)
    })
    localStorage.removeItem(KEY)
    setGraded({ items, score, usedMin, tpl: session.tpl })
    setSession(null)
    setGrading(false)
  }, [session])

  if (grading) return <div className="card p-8 text-center text-muted">Correction en cours : exécution de tous les tests…</div>
  if (graded) return <Results g={graded} onBack={() => setGraded(null)} />
  if (session) return <Running session={session} saveCodes={saveCodes} onFinish={finish} onAbort={() => { localStorage.removeItem(KEY); setSession(null) }} />
  return <Chooser onStart={start} />
}

function Chooser({ onStart }: { onStart: (t: ExamTemplate) => void }) {
  const app = useAppState()
  const past = [...app.exams].reverse().slice(0, 8)
  return (
    <div className="space-y-6 fade-in">
      <PageTitle title="Examens blancs" sub="Plusieurs exercices en séance chronométrée, difficulté progressive, note sur 20 et correction détaillée." />
      <div className="card border-warn/40 p-3 text-sm text-muted">
        Ces séances sont <strong className="text-text">inspirées du style</strong> des exercices d'algorithmique de 3ème Info. Ce ne sont pas des sujets officiels.
        Pas d'indices ni de solutions pendant la séance : la correction arrive à la fin.
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {EXAM_TEMPLATES.map((t) => {
          const exs = examExercises(t)
          return (
            <div key={t.id} className="card flex flex-col p-4">
              <div className="font-semibold">{t.title}</div>
              <p className="mb-2 text-sm text-muted">{t.desc}</p>
              <div className="mb-3 flex flex-wrap gap-1.5">
                <span className="chip">{exs.length} exercices</span>
                <span className="chip">{t.minutes} min</span>
                {exs.map((e) => <LevelChip key={e.id} level={e.level} />)}
              </div>
              <button className="btn btn-primary mt-auto self-start" onClick={() => onStart(t)}>Commencer</button>
            </div>
          )
        })}
        <div className="card flex flex-col border-dashed p-4">
          <div className="font-semibold">Séance aléatoire</div>
          <p className="mb-3 text-sm text-muted">5 exercices tirés au hasard dans des chapitres différents, du niveau 2 au niveau 5.</p>
          <button className="btn mt-auto self-start" onClick={() => onStart(randomExam())}>🎲 Générer et commencer</button>
        </div>
      </div>
      {past.length > 0 && (
        <section className="card p-4">
          <h2 className="mb-2 font-semibold">Historique</h2>
          <ul className="divide-y divide-line text-sm">
            {past.map((e) => (
              <li key={e.ts} className="flex flex-wrap items-center gap-3 py-2">
                <span className="min-w-0 flex-1 truncate">{e.title}</span>
                <span className="text-xs text-muted">{new Date(e.ts).toLocaleDateString('fr-FR')} · {e.used}/{e.minutes} min</span>
                <strong className={e.score >= 10 ? 'text-ok' : 'text-bad'}>{e.score}/20</strong>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function Running({ session, saveCodes, onFinish, onAbort }: { session: Session; saveCodes: (c: Record<string, string>) => void; onFinish: () => void; onAbort: () => void }) {
  const app = useAppState()
  const exs = useMemo(() => examExercises(session.tpl), [session.tpl])
  const [cur, setCur] = useState(0)
  const [codes, setCodes] = useState<Record<string, string>>(() => Object.fromEntries(exs.map((e) => [e.id, session.codes[e.id] ?? e.starter])))
  const [now, setNow] = useState(Date.now())
  const [inputs, setInputs] = useState<Record<string, string>>({})
  const [out, setOut] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const finished = useRef(false)
  const ex = exs[cur]
  const total = session.tpl.minutes * 60
  const left = Math.max(0, total - Math.floor((now - session.startedAt) / 1000))

  useEffect(() => {
    runner.start().catch(() => {})
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (left === 0 && !finished.current) {
      finished.current = true
      onFinish()
    }
  }, [left, onFinish])
  useEffect(() => {
    const t = setTimeout(() => saveCodes(codes), 500)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codes])

  const doRun = async () => {
    setBusy(true)
    const r = await run(fullProgram(ex, codes[ex.id]), splitInputs(inputs[ex.id] ?? ex.tests[0]?.input ?? ''), { echo: true, timeoutMs: 6000 })
    setOut((o) => ({ ...o, [ex.id]: r.stdout + (r.error ? `\n${r.line ? 'Ligne ' + r.line + ' — ' : ''}${r.error}` : '') }))
    setBusy(false)
  }
  const mm = String(Math.floor(left / 60)).padStart(2, '0')
  const ss = String(left % 60).padStart(2, '0')
  const urgent = left < 300

  return (
    <div className="space-y-3 fade-in">
      <div className="card flex flex-wrap items-center gap-3 p-3">
        <strong>{session.tpl.title}</strong>
        <EngineBadge />
        <span className={`ml-auto text-xl font-semibold tabular-nums ${urgent ? 'text-bad' : ''}`} aria-live="off" aria-label={`Temps restant ${mm} minutes ${ss} secondes`}>⏱ {mm}:{ss}</span>
        <button className="btn btn-ghost" onClick={() => { if (window.confirm('Abandonner la séance ? Rien ne sera noté.')) onAbort() }}>Abandonner</button>
        <button className="btn btn-primary" onClick={() => { if (window.confirm('Terminer et corriger maintenant ?')) { finished.current = true; onFinish() } }}>Terminer et corriger</button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {exs.map((e, i) => (
          <button key={e.id} onClick={() => setCur(i)} className={`btn ${i === cur ? '!border-accent' : ''}`}>
            Exercice {i + 1} {codes[e.id] !== e.starter && <span className="text-ok">●</span>}
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:h-[calc(100vh-14rem)] lg:grid-cols-2">
        <section className="card min-h-0 space-y-3 overflow-auto p-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">{ex.title}</h2>
            <LevelChip level={ex.level} />
          </div>
          <Md text={ex.statement} />
          <div className="grid gap-2 text-sm sm:grid-cols-2">
            <div><div className="label">Entrée</div><p className="text-muted">{ex.inputSpec}</p></div>
            <div><div className="label">Sortie</div><p className="text-muted">{ex.outputSpec}</p></div>
          </div>
          {ex.tests.filter((t) => !t.hidden).slice(0, 2).map((t, i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-2">
              <pre className="code !p-2">{t.input === '' ? '(aucune entrée)' : t.input}</pre>
              <pre className="code !p-2">{t.expected}</pre>
            </div>
          ))}
        </section>
        <section className="flex min-h-0 flex-col gap-3">
          <div className="card min-h-[320px] flex-1 overflow-hidden">
            <CodeEditor key={ex.id} value={codes[ex.id]} onChange={(v) => setCodes((c) => ({ ...c, [ex.id]: v }))} onRun={doRun} fontSize={app.settings.fontSize} docKey={ex.id} />
          </div>
          <div className="card grid shrink-0 gap-2 p-3 sm:grid-cols-[1fr_2fr]">
            <textarea className="input mono h-24 resize-none" value={inputs[ex.id] ?? ex.tests[0]?.input ?? ''} onChange={(e) => setInputs((i) => ({ ...i, [ex.id]: e.target.value }))} aria-label="Entrée" />
            <div className="flex flex-col gap-2">
              <button className="btn self-start" disabled={busy} onClick={doRun}>▶ Exécuter</button>
              <pre className="code h-16 flex-1 !whitespace-pre-wrap">{out[ex.id] ?? ''}</pre>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function Results({ g, onBack }: { g: { items: Graded[]; score: number; usedMin: number; tpl: ExamTemplate }; onBack: () => void }) {
  const mention = g.score >= 16 ? 'Très bien' : g.score >= 14 ? 'Bien' : g.score >= 12 ? 'Assez bien' : g.score >= 10 ? 'Passable' : 'À retravailler'
  const byChapter = new Map<string, { passed: number; total: number }>()
  for (const it of g.items) {
    const c = byChapter.get(it.chapter) ?? { passed: 0, total: 0 }
    c.passed += it.passed
    c.total += it.total
    byChapter.set(it.chapter, c)
  }
  return (
    <div className="space-y-5 fade-in">
      <PageTitle title="Résultat" sub={g.tpl.title} right={<button className="btn" onClick={onBack}>Retour aux séances</button>} />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card p-4"><div className="label">Note</div><div className="text-4xl font-semibold tabular-nums">{g.score}<span className="text-lg text-muted">/20</span></div><div className="text-sm text-muted">{mention}</div></div>
        <div className="card p-4"><div className="label">Temps</div><div className="text-2xl font-semibold tabular-nums">{g.usedMin} min</div><div className="text-sm text-muted">sur {g.tpl.minutes} min</div></div>
        <div className="card p-4"><div className="label">Tests réussis</div><div className="text-2xl font-semibold tabular-nums">{g.items.reduce((a, b) => a + b.passed, 0)}/{g.items.reduce((a, b) => a + b.total, 0)}</div></div>
      </div>
      <section className="card p-4">
        <h2 className="mb-3 font-semibold">Détail par exercice</h2>
        <ul className="space-y-3">
          {g.items.map((it, i) => (
            <li key={it.id}>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium">{i + 1}. {it.title}</span>
                <LevelChip level={it.level as 1} />
                <span className="ml-auto tabular-nums">{it.passed}/{it.total} tests · <strong>{it.got.toFixed(1)}</strong>/{it.pts.toFixed(1)} pts</span>
              </div>
              <Bar pct={(it.passed / it.total) * 100} tone={it.passed === it.total ? 'ok' : 'accent'} />
            </li>
          ))}
        </ul>
      </section>
      <section className="card p-4">
        <h2 className="mb-3 font-semibold">Par chapitre</h2>
        <ul className="grid gap-2 sm:grid-cols-2 text-sm">
          {[...byChapter].map(([c, v]) => (
            <li key={c} className="flex justify-between"><span>{chapterById(c)?.title}</span><span className="tabular-nums">{Math.round((v.passed / v.total) * 100)} %</span></li>
          ))}
        </ul>
      </section>
      <section className="space-y-3">
        <h2 className="font-semibold">Correction détaillée</h2>
        {exerciseCorrections(g)}
      </section>
    </div>
  )
}

function exerciseCorrections(g: { items: Graded[] }) {
  return g.items.map((it, i) => {
    const ex = examExercises({ ids: [it.id] } as ExamTemplate)[0]
    const failing = it.results.filter((r) => !r.passed)
    return (
      <details key={it.id} className="card p-4" open={failing.length > 0 && i === g.items.findIndex((x) => x.passed < x.total)}>
        <summary className="cursor-pointer font-medium">{i + 1}. {it.title} — {it.passed === it.total ? '✓ réussi' : `${it.passed}/${it.total}`}</summary>
        <div className="mt-3 space-y-3">
          {failing.slice(0, 2).map((r) => (
            <p key={r.index} className="text-sm text-warn">💡 Test {r.index + 1} : {r.diag}</p>
          ))}
          <div className="grid gap-3 lg:grid-cols-2">
            <div><div className="label mb-1">Ton code</div><pre className="code">{it.code}</pre></div>
            <div><div className="label mb-1">Solution</div><pre className="code">{ex.solution}</pre></div>
          </div>
          <div><div className="label mb-1">En pseudo-code</div><pre className="code">{ex.pseudo}</pre></div>
          <Md text={ex.explanation} className="text-sm" />
        </div>
      </details>
    )
  })
}
