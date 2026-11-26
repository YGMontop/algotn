import { Link } from 'react-router-dom'
import { useAppState } from '../lib/store'
import { levelInfo, streakInfo, solvedCount } from '../lib/xp'
import { chapterStats, conceptStats, recommend } from '../lib/adaptive'
import { CHAPTERS } from '../data/curriculum'
import { ALL_EXERCISES, exerciseById, EXERCISES } from '../data/exercises'
import { dailyFor, BAND_LABEL } from '../lib/daily'
import { dateStr } from '../lib/dates'
import { Bar, LevelChip, PageTitle, Stat } from '../components/ui'

export function Dashboard() {
  const s = useAppState()
  const lv = levelInfo(s.xp)
  const st = streakInfo(s.days)
  const solved = solvedCount(s)
  const tried = Object.values(s.ex).filter((e) => e.submissions > 0).length
  const okAttempts = s.attempts.filter((a) => a.ok).length
  const rate = s.attempts.length ? Math.round((okAttempts / s.attempts.length) * 100) : null
  const chStats = chapterStats(s)
  const concepts = conceptStats(s).filter((c) => c.submissions > 0)
  const weakest = [...concepts].filter((c) => c.failRate > 0).sort((a, b) => b.failRate - a.failRate || a.mastery - b.mastery).slice(0, 4)
  const strongest = [...concepts].filter((c) => c.solved > 0).sort((a, b) => b.mastery - a.mastery).slice(0, 4)
  const recs = recommend(s, 4)
  const today = dailyFor(dateStr())
  const dailyDone = !!s.dailyDone[dateStr()]
  const recent = s.attempts.slice(-6).reverse()
  const fresh = s.attempts.length === 0

  return (
    <div className="space-y-6 fade-in">
      <PageTitle
        title={fresh ? 'Bienvenue sur AlgoTN' : 'Tableau de bord'}
        sub={fresh ? "Entraînement algorithmique pour la 3ème année Sciences de l'Informatique. Ta progression reste dans ce navigateur." : 'Ta progression, calculée localement à partir de tes soumissions.'}
        right={
          <Link to={fresh ? '/learn/variables' : recs[0] ? `/exercise/${recs[0].ex.id}` : '/practice'} className="btn btn-primary">
            {fresh ? 'Commencer le chapitre 1 →' : 'Continuer →'}
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Niveau" value={`${lv.level} · ${lv.title}`} sub={<><Bar pct={lv.pct} /><div className="mt-1">{s.xp} XP · {lv.span - lv.into} XP pour le niveau {lv.level + 1}</div></>} />
        <Stat label="Réussis" value={`${solved}`} sub={`${tried} essayés sur ${EXERCISES.length} exercices`} />
        <Stat label="Taux de réussite" value={rate === null ? '—' : `${rate} %`} sub={`${okAttempts} soumissions réussies sur ${s.attempts.length}`} />
        <Stat label="Série" value={`🔥 ${st.current} j`} sub={st.activeToday ? "Fait aujourd'hui ✓" : 'Réussis un exercice aujourd\'hui'} />
        <Stat label="Meilleure série" value={`${st.best} j`} sub="jours consécutifs" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card p-4 lg:col-span-2">
          <h2 className="mb-3 font-semibold">Recommandé pour toi</h2>
          <ul className="space-y-2">
            {recs.map((r) => (
              <li key={r.ex.id}>
                <Link to={`/exercise/${r.ex.id}`} className="card flex flex-wrap items-center gap-3 !bg-panel2 p-3 no-underline hover:border-muted">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">{r.ex.title}</div>
                    <div className="text-xs text-muted">{r.reason}</div>
                  </div>
                  <LevelChip level={r.ex.level} />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Défi du jour</h2>
            <span className="chip">{BAND_LABEL[today.band]}</span>
          </div>
          <p className="mt-2 font-medium">{today.ex.title}</p>
          <p className="text-xs text-muted">≈ {today.ex.minutes} min · {today.ex.concepts.slice(0, 3).join(', ')}</p>
          <Link to="/daily" className={`btn mt-3 ${dailyDone ? '' : 'btn-primary'}`}>
            {dailyDone ? '✓ Réussi — revoir' : 'Relever le défi'}
          </Link>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card p-4 lg:col-span-2">
          <h2 className="mb-3 font-semibold">Maîtrise par chapitre</h2>
          <div className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {CHAPTERS.map((c) => {
              const cs = chStats.find((x) => x.id === c.id)!
              return (
                <Link key={c.id} to={`/learn/${c.id}`} className="block no-underline">
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="truncate pr-2">{c.num}. {c.title}</span>
                    <span className="shrink-0 text-xs text-muted tabular-nums">{cs.solved}/{cs.total}</span>
                  </div>
                  <Bar pct={cs.mastery} tone={cs.solved === cs.total && cs.total > 0 ? 'ok' : 'accent'} />
                </Link>
              )
            })}
          </div>
        </section>

        <div className="space-y-4">
          <section className="card p-4">
            <h2 className="mb-2 font-semibold">Notions à retravailler</h2>
            {weakest.length === 0 ? (
              <p className="text-sm text-muted">Pas assez de données : l'analyse apparaît après quelques soumissions.</p>
            ) : (
              <ul className="space-y-1.5 text-sm">
                {weakest.map((c) => (
                  <li key={c.concept} className="flex justify-between gap-2">
                    <span>#{c.concept}</span>
                    <span className="text-bad tabular-nums">{Math.round(c.failRate * 100)} % d'échecs</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="card p-4">
            <h2 className="mb-2 font-semibold">Points forts</h2>
            {strongest.length === 0 ? (
              <p className="text-sm text-muted">Réussis quelques exercices pour voir tes points forts.</p>
            ) : (
              <ul className="space-y-1.5 text-sm">
                {strongest.map((c) => (
                  <li key={c.concept} className="flex justify-between gap-2">
                    <span>#{c.concept}</span>
                    <span className="text-ok tabular-nums">{c.mastery} % · {c.stage}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <section className="card p-4">
        <h2 className="mb-3 font-semibold">Activité récente</h2>
        {recent.length === 0 ? (
          <p className="text-sm text-muted">Rien pour l'instant — lance un premier exercice !</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {recent.map((a) => {
              const e = exerciseById(a.exId)
              return (
                <li key={a.ts} className="flex flex-wrap items-center gap-3 py-2">
                  <span className={a.ok ? 'text-ok' : 'text-bad'}>{a.ok ? '✓' : '✗'}</span>
                  <Link to={`/exercise/${a.exId}`} className="min-w-0 flex-1 truncate no-underline hover:underline">{e?.title ?? a.exId}</Link>
                  <span className="tabular-nums text-muted">{a.passed}/{a.total} tests</span>
                  <span className="text-xs text-muted">{new Date(a.ts).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
      <p className="text-xs text-muted">{ALL_EXERCISES.length} exercices disponibles hors ligne (dont {ALL_EXERCISES.length - EXERCISES.length} défis quotidiens).</p>
    </div>
  )
}
