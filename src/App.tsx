import { useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAppState } from './lib/store'
import { levelInfo, streakInfo } from './lib/xp'
import { Dashboard } from './pages/Dashboard'
import { Learn, ChapterPage } from './pages/Learn'
import { Practice } from './pages/Practice'
import { ExercisePage } from './pages/ExercisePage'
import { DailyPage } from './pages/Daily'
import { ExamPage } from './pages/Exam'
import { AchievementsPage } from './pages/Achievements'
import { SettingsPage } from './pages/Settings'

const NAV: [string, string][] = [
  ['/', 'Tableau de bord'],
  ['/learn', 'Apprendre'],
  ['/practice', 'S\'entraîner'],
  ['/daily', 'Défi du jour'],
  ['/exam', 'Examens'],
  ['/achievements', 'Succès'],
  ['/settings', 'Profil'],
]

function useOnline() {
  const [on, setOn] = useState(navigator.onLine)
  useEffect(() => {
    const a = () => setOn(true)
    const b = () => setOn(false)
    window.addEventListener('online', a)
    window.addEventListener('offline', b)
    return () => {
      window.removeEventListener('online', a)
      window.removeEventListener('offline', b)
    }
  }, [])
  return on
}

export default function App() {
  const app = useAppState()
  const online = useOnline()
  const loc = useLocation()
  const lv = levelInfo(app.xp)
  const st = streakInfo(app.days)

  // theme
  useEffect(() => {
    const apply = () => {
      let t = app.settings.theme
      if (t === 'system') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      document.documentElement.dataset.theme = t
    }
    apply()
    const mq = matchMedia('(prefers-color-scheme: dark)')
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [app.settings.theme])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [loc.pathname])

  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center gap-3 px-4 py-2">
          <NavLink to="/" className="flex items-center gap-2 font-semibold tracking-tight no-underline" aria-label="AlgoTN, accueil">
            <img src="./icon.svg" alt="" className="h-7 w-7" />
            <span className="hidden sm:inline">AlgoTN</span>
          </NavLink>
          <nav className="-mx-1 flex flex-1 gap-0.5 overflow-x-auto px-1" aria-label="Navigation principale">
            {NAV.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-md px-3 py-1.5 text-sm no-underline ${isActive ? 'bg-panel2 font-semibold' : 'text-muted hover:text-text'}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <span className="chip" title={`${app.xp} XP`}>Niv. {lv.level} · {lv.title}</span>
            <span className="chip" title="Série de jours consécutifs avec au moins un exercice réussi">🔥 {st.current}</span>
          </div>
          <span className="chip" title={online ? 'Connecté' : 'Hors ligne : tout continue de fonctionner'}>
            <span className={`inline-block h-2 w-2 rounded-full ${online ? 'bg-ok' : 'bg-warn'}`} />
            {online ? 'En ligne' : 'Hors ligne'}
          </span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-5">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/learn/:chapterId" element={<ChapterPage />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/exercise/:id" element={<ExercisePage />} />
          <Route path="/daily" element={<DailyPage />} />
          <Route path="/daily/:date" element={<DailyPage />} />
          <Route path="/exam" element={<ExamPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
