import { Link, useParams } from 'react-router-dom'
import { useAppState } from '../lib/store'
import { BAND_LABEL, FIRST_DAY, dailyFor, pastDays } from '../lib/daily'
import { dateStr, frDate } from '../lib/dates'
import { streakInfo } from '../lib/xp'
import { exProgress } from '../lib/store'
import { ExerciseWorkspace } from '../components/ExerciseWorkspace'
import { Empty } from '../components/ui'

export function DailyPage() {
  const { date } = useParams()
  const s = useAppState()
  const today = dateStr()
  const d = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : today
  if (d > today || d < FIRST_DAY) return <Empty>Cette date n'est pas disponible. <Link to="/daily" className="underline">Défi du jour</Link></Empty>
  const { ex, band } = dailyFor(d)
  const st = streakInfo(s.days)
  const done = !!s.dailyDone[d] || exProgress(s, ex.id).solved
  const past = pastDays(30, today)

  return (
    <div className="space-y-4 fade-in">
      <div className="card flex flex-wrap items-center gap-x-6 gap-y-2 p-3">
        <div>
          <div className="label">{d === today ? "Défi d'aujourd'hui" : 'Défi passé'}</div>
          <div className="font-semibold capitalize">{frDate(d)}</div>
        </div>
        <span className="chip">{BAND_LABEL[band]}</span>
        <span className="chip">≈ {ex.minutes} min</span>
        {done && <span className="chip !text-ok">✓ réussi</span>}
        <span className="chip ml-auto" title="Série de jours avec au moins un exercice réussi">🔥 série : {st.current} j</span>
        {d === today && !done && <span className="text-xs text-muted">Réussi aujourd'hui = XP × 1,5</span>}
      </div>

      <ExerciseWorkspace key={ex.id + d} ex={ex} nextHref="/daily" />

      <section className="card p-4">
        <h2 className="mb-1 font-semibold">Défis précédents</h2>
        <p className="mb-3 text-xs text-muted">Tout est stocké dans l'application : les anciens défis restent accessibles hors ligne.</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {past.map((pd) => {
            const x = dailyFor(pd)
            const ok = !!s.dailyDone[pd] || exProgress(s, x.ex.id).solved
            return (
              <Link key={pd} to={pd === today ? '/daily' : `/daily/${pd}`} className={`card flex items-center gap-2 !bg-panel2 p-2.5 text-sm no-underline hover:border-muted ${pd === d ? '!border-accent' : ''}`}>
                <span className={ok ? 'text-ok' : 'text-muted'}>{ok ? '✓' : '○'}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{x.ex.title}</div>
                  <div className="text-xs capitalize text-muted">{frDate(pd)} · {BAND_LABEL[x.band]}</div>
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
