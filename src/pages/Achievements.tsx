import { ACHIEVEMENTS, chapterComplete } from '../lib/achievements'
import { useAppState, exProgress } from '../lib/store'
import { CHAPTERS } from '../data/curriculum'
import { ALL_EXERCISES } from '../data/exercises'
import { levelInfo, streakInfo } from '../lib/xp'
import { PageTitle, Stat } from '../components/ui'

export function AchievementsPage() {
  const s = useAppState()
  const got = ACHIEVEMENTS.filter((a) => s.achievements[a.id])
  const lv = levelInfo(s.xp)
  const st = streakInfo(s.days)
  const done = CHAPTERS.filter((c) => chapterComplete(s, c.id))
  // personal bests: fastest solves and cleanest solves (no hints)
  const solved = ALL_EXERCISES.filter((e) => exProgress(s, e.id).solved)
  const fastest = solved
    .map((e) => ({ e, ms: exProgress(s, e.id).bestMs ?? Infinity }))
    .filter((x) => x.ms < Infinity)
    .sort((a, b) => a.ms - b.ms)
    .slice(0, 5)
  const clean = solved.filter((e) => exProgress(s, e.id).hints === 0 && !exProgress(s, e.id).solutionViewed).length

  return (
    <div className="space-y-6 fade-in">
      <PageTitle title="Succès" sub="Pas de classement mondial : tu te mesures à toi-même. Tout est calculé et gardé sur cet appareil." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Succès" value={`${got.length}/${ACHIEVEMENTS.length}`} />
        <Stat label="Niveau" value={lv.level} sub={`${s.xp} XP`} />
        <Stat label="Meilleure série" value={`${st.best} j`} />
        <Stat label="Réussis sans aide" value={clean} sub="ni indice ni solution" />
      </div>

      <section>
        <h2 className="label mb-2">Succès</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((a) => {
            const t = s.achievements[a.id]
            return (
              <div key={a.id} className={`card flex gap-3 p-3 ${t ? '' : 'opacity-60'}`}>
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${t ? 'bg-accent-soft text-accent' : 'bg-panel2 text-muted'}`} aria-hidden>{t ? '★' : '🔒'}</div>
                <div>
                  <div className="font-medium">{a.title}</div>
                  <div className="text-xs text-muted">{a.desc}</div>
                  {t && <div className="mt-0.5 text-xs text-ok">Obtenu le {new Date(t).toLocaleDateString('fr-FR')}</div>}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section>
        <h2 className="label mb-2">Badges de chapitre ({done.length}/{CHAPTERS.length})</h2>
        <div className="flex flex-wrap gap-2">
          {CHAPTERS.map((c) => {
            const ok = chapterComplete(s, c.id)
            return (
              <span key={c.id} className={`chip ${ok ? '!border-ok !text-ok' : ''}`} title={ok ? 'Chapitre terminé' : 'Réussis tous les exercices'}>
                {ok ? '✓' : '○'} {c.num}. {c.title}
              </span>
            )
          })}
        </div>
      </section>

      <section className="card p-4">
        <h2 className="mb-2 font-semibold">Records personnels</h2>
        {fastest.length === 0 ? (
          <p className="text-sm text-muted">Réussis des exercices pour enregistrer tes temps.</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {fastest.map(({ e, ms }) => (
              <li key={e.id} className="flex justify-between py-1.5"><span>{e.title}</span><span className="tabular-nums text-muted">{ms < 60000 ? Math.round(ms / 1000) + ' s' : Math.round(ms / 60000) + ' min'}</span></li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-xs text-muted">Le temps compte depuis l'ouverture de l'exercice jusqu'à la soumission réussie.</p>
      </section>
    </div>
  )
}
