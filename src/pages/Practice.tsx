import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { EXERCISES } from '../data/exercises'
import { CHAPTERS } from '../data/curriculum'
import { exProgress, useAppState } from '../lib/store'
import { randomExercise, currentLevel } from '../lib/adaptive'
import { LEVEL_LABEL, type Level } from '../types'
import { LevelChip, PageTitle, Empty } from '../components/ui'

const CONCEPTS = [...new Set(EXERCISES.flatMap((e) => e.concepts))].sort((a, b) => a.localeCompare(b, 'fr'))

export function Practice() {
  const s = useAppState()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [chapter, setChapter] = useState('')
  const [concept, setConcept] = useState('')
  const [level, setLevel] = useState('')
  const [status, setStatus] = useState('')
  const [fav, setFav] = useState(false)

  const list = useMemo(() => {
    const nq = q.trim().toLowerCase()
    return EXERCISES.filter((e) => {
      const p = exProgress(s, e.id)
      if (nq && !(e.title.toLowerCase().includes(nq) || e.concepts.some((c) => c.toLowerCase().includes(nq)) || e.statement.toLowerCase().includes(nq))) return false
      if (chapter && e.chapter !== chapter) return false
      if (concept && !e.concepts.includes(concept)) return false
      if (level && e.level !== Number(level)) return false
      if (status === 'todo' && p.submissions > 0) return false
      if (status === 'progress' && !(p.submissions > 0 && !p.solved)) return false
      if (status === 'done' && !p.solved) return false
      if (fav && !p.bookmarked) return false
      return true
    })
  }, [s, q, chapter, concept, level, status, fav])

  const surprise = () => {
    const e = randomExercise(s)
    if (e) nav(`/exercise/${e.id}`)
  }
  const chNum = (id: string) => CHAPTERS.find((c) => c.id === id)?.num ?? 0
  const reset = () => { setQ(''); setChapter(''); setConcept(''); setLevel(''); setStatus(''); setFav(false) }
  const filtered = q || chapter || concept || level || status || fav

  return (
    <div className="space-y-4 fade-in">
      <PageTitle
        title="S'entraîner"
        sub={`${EXERCISES.length} exercices. Filtre par chapitre, notion, difficulté ou statut.`}
        right={
          <button className="btn btn-primary" onClick={surprise} title={`Un exercice adapté à ton niveau actuel (${LEVEL_LABEL[currentLevel(s) as Level]})`}>
            🎲 Exercice aléatoire
          </button>
        }
      />
      <div className="card grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-6">
        <input className="input lg:col-span-2" placeholder="Rechercher (titre, notion, énoncé)…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher" />
        <select className="input" value={chapter} onChange={(e) => setChapter(e.target.value)} aria-label="Chapitre">
          <option value="">Tous les chapitres</option>
          {CHAPTERS.map((c) => <option key={c.id} value={c.id}>{c.num}. {c.title}</option>)}
        </select>
        <select className="input" value={concept} onChange={(e) => setConcept(e.target.value)} aria-label="Notion">
          <option value="">Toutes les notions</option>
          {CONCEPTS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input" value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Difficulté">
          <option value="">Toute difficulté</option>
          {Object.entries(LEVEL_LABEL).map(([k, v]) => <option key={k} value={k}>{k} · {v}</option>)}
        </select>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Statut">
          <option value="">Tous les statuts</option>
          <option value="todo">Non commencés</option>
          <option value="progress">En cours</option>
          <option value="done">Réussis</option>
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={fav} onChange={(e) => setFav(e.target.checked)} /> Favoris seulement
        </label>
        {filtered && <button className="btn btn-ghost justify-self-start" onClick={reset}>Effacer les filtres</button>}
      </div>

      {list.length === 0 ? (
        <Empty>Aucun exercice ne correspond à ces filtres.</Empty>
      ) : (
        <div className="card divide-y divide-line">
          {list.map((e) => {
            const p = exProgress(s, e.id)
            return (
              <Link key={e.id} to={`/exercise/${e.id}`} className="flex flex-wrap items-center gap-3 px-4 py-2.5 no-underline hover:bg-panel2">
                <span className={`w-5 text-center ${p.solved ? 'text-ok' : p.submissions ? 'text-warn' : 'text-muted'}`}>{p.solved ? '✓' : p.submissions ? '◐' : '○'}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{e.title}</div>
                  <div className="truncate text-xs text-muted">Ch. {chNum(e.chapter)} · {e.concepts.slice(0, 3).join(', ')}</div>
                </div>
                {e.extra && <span className="chip !text-warn">complément</span>}
                {p.bookmarked && <span className="text-warn">★</span>}
                <LevelChip level={e.level} />
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
