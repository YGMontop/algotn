import { Link, useParams } from 'react-router-dom'
import { CHAPTERS, PARTS, chapterById } from '../data/curriculum'
import { exercisesOfChapter } from '../data/exercises'
import { chapterStats } from '../lib/adaptive'
import { exProgress, useAppState } from '../lib/store'
import { Bar, Empty, LevelChip, PageTitle } from '../components/ui'
import { Md } from '../components/Md'
import { LEVEL_LABEL, SKILL_LABEL } from '../types'

export function Learn() {
  const s = useAppState()
  const stats = chapterStats(s)
  return (
    <div className="space-y-8 fade-in">
      <PageTitle title="Apprendre" sub="26 chapitres, du premier print() aux algorithmes d'approximation. Chaque chapitre : un rappel de cours puis des exercices du plus simple au plus difficile." />
      {PARTS.map((part) => (
        <section key={part.id}>
          <h2 className="label mb-2">{part.title}</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {part.chapters.map((id) => {
              const c = chapterById(id)
              const cs = stats.find((x) => x.id === id)!
              const done = cs.total > 0 && cs.solved === cs.total
              return (
                <Link key={id} to={`/learn/${id}`} className="card block p-4 no-underline transition-colors hover:border-muted">
                  <div className="mb-1 flex items-start justify-between gap-2">
                    <div className="font-medium">
                      <span className="mr-1.5 text-muted">{c.num}.</span>
                      {c.title}
                    </div>
                    {done && <span className="chip !text-ok">✓ complet</span>}
                    {c.extra && !done && <span className="chip !text-warn" title="Hors du cœur du programme">complément</span>}
                  </div>
                  <p className="mb-3 text-sm text-muted">{c.summary}</p>
                  <Bar pct={cs.total ? (cs.solved / cs.total) * 100 : 0} tone={done ? 'ok' : 'accent'} />
                  <div className="mt-1 text-xs text-muted">{cs.solved}/{cs.total} exercices</div>
                </Link>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

export function ChapterPage() {
  const { chapterId } = useParams()
  const s = useAppState()
  const ch = CHAPTERS.find((c) => c.id === chapterId)
  if (!ch) return <Empty>Chapitre introuvable. <Link to="/learn" className="underline">Retour</Link></Empty>
  const list = exercisesOfChapter(ch.id)
  const idx = CHAPTERS.indexOf(ch)
  const prev = CHAPTERS[idx - 1]
  const next = CHAPTERS[idx + 1]
  return (
    <div className="mx-auto max-w-4xl space-y-6 fade-in">
      <PageTitle
        title={`${ch.num}. ${ch.title}`}
        sub={ch.summary}
        right={
          <div className="flex gap-2">
            {prev && <Link to={`/learn/${prev.id}`} className="btn btn-ghost">← {prev.num}</Link>}
            {next && <Link to={`/learn/${next.id}`} className="btn btn-ghost">{next.num} →</Link>}
          </div>
        }
      />
      {ch.extra && (
        <div className="card border-warn/50 p-3 text-sm">
          <strong className="text-warn">Matière complémentaire.</strong> Ce chapitre prolonge le programme de 3ème Info (optimisation / approximation). Vérifie avec ton enseignant ce qui est exigible.
        </div>
      )}
      <section className="card p-5">
        <div className="label mb-2">Rappel de cours</div>
        <Md text={ch.lesson} />
        {ch.pseudo && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th className="pb-1 pr-4 font-medium">Algorithme</th>
                  <th className="pb-1 font-medium">Python</th>
                </tr>
              </thead>
              <tbody>
                {ch.pseudo.map(([a, p]) => (
                  <tr key={a} className="border-t border-line align-top">
                    <td className="py-1.5 pr-4"><code className="mono whitespace-pre-wrap text-[0.85em]">{a}</code></td>
                    <td className="py-1.5"><code className="mono whitespace-pre-wrap text-[0.85em]">{p}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="label mb-2">Exercices ({list.length})</h2>
        <ul className="space-y-2">
          {list.map((e) => {
            const p = exProgress(s, e.id)
            return (
              <li key={e.id}>
                <Link to={`/exercise/${e.id}`} className="card flex flex-wrap items-center gap-3 p-3 no-underline transition-colors hover:border-muted">
                  <span className={`w-5 text-center ${p.solved ? 'text-ok' : p.submissions ? 'text-warn' : 'text-muted'}`} aria-label={p.solved ? 'réussi' : p.submissions ? 'en cours' : 'non commencé'}>
                    {p.solved ? '✓' : p.submissions ? '◐' : '○'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{e.title}</div>
                    <div className="text-xs text-muted">{SKILL_LABEL[e.skill]} · {e.concepts.slice(0, 3).join(', ')}</div>
                  </div>
                  {e.extra && <span className="chip !text-warn">complément</span>}
                  <LevelChip level={e.level} />
                  {p.bookmarked && <span className="text-warn" aria-label="favori">★</span>}
                </Link>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 text-xs text-muted">Niveaux : {Object.entries(LEVEL_LABEL).map(([k, v]) => `${k} ${v}`).join(' · ')}</p>
      </section>
    </div>
  )
}
