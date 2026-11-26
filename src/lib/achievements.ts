import type { AppState } from './store'
import { ALL_EXERCISES, EXERCISES } from '../data/exercises'
import { CHAPTERS } from '../data/curriculum'
import { levelInfo, streakInfo, solvedCount } from './xp'

export interface Achievement {
  id: string
  title: string
  desc: string
  test: (s: AppState) => boolean
}

const solvedList = (s: AppState) =>
  ALL_EXERCISES.filter((e) => s.ex[e.id]?.solved)

export const chapterComplete = (s: AppState, chapterId: string) => {
  const list = EXERCISES.filter((e) => e.chapter === chapterId)
  return list.length > 0 && list.every((e) => s.ex[e.id]?.solved)
}
export const completedChapters = (s: AppState) => CHAPTERS.filter((c) => chapterComplete(s, c.id))

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', title: 'Premier pas', desc: 'Réussir ton premier exercice.', test: (s) => solvedCount(s) >= 1 },
  { id: 'ten', title: 'Dix et ça continue', desc: 'Réussir 10 exercices.', test: (s) => solvedCount(s) >= 10 },
  { id: 'fifty', title: 'Demi-centurion', desc: 'Réussir 50 exercices.', test: (s) => solvedCount(s) >= 50 },
  { id: 'nohint', title: 'Sans filet', desc: 'Réussir un exercice de niveau 3 ou plus sans aucun indice.', test: (s) => solvedList(s).some((e) => e.level >= 3 && s.ex[e.id].hints === 0 && !s.ex[e.id].solutionViewed) },
  { id: 'hard', title: 'Tête dure', desc: 'Réussir un exercice de niveau Défi (5).', test: (s) => solvedList(s).some((e) => e.level === 5) },
  { id: 'recode', title: 'Reconstructeur', desc: 'Recoder à la main 5 fonctions du langage.', test: (s) => solvedList(s).filter((e) => e.skill === 'recoder').length >= 5 },
  { id: 'streak3', title: 'Trois jours de suite', desc: 'Atteindre une série de 3 jours.', test: (s) => streakInfo(s.days).best >= 3 },
  { id: 'streak7', title: 'Semaine complète', desc: 'Atteindre une série de 7 jours.', test: (s) => streakInfo(s.days).best >= 7 },
  { id: 'streak30', title: 'Un mois de régularité', desc: 'Atteindre une série de 30 jours.', test: (s) => streakInfo(s.days).best >= 30 },
  { id: 'level5', title: 'Algorithmicien', desc: 'Atteindre le niveau 5.', test: (s) => levelInfo(s.xp).level >= 5 },
  { id: 'chapter', title: 'Chapitre bouclé', desc: 'Réussir tous les exercices d\'un chapitre.', test: (s) => completedChapters(s).length >= 1 },
  { id: 'daily1', title: 'Défi du jour', desc: 'Réussir un défi quotidien.', test: (s) => Object.keys(s.dailyDone).length >= 1 },
  { id: 'daily7', title: 'Sept défis', desc: 'Réussir 7 défis quotidiens.', test: (s) => Object.keys(s.dailyDone).length >= 7 },
  { id: 'exam1', title: 'Première épreuve', desc: 'Terminer un examen blanc.', test: (s) => s.exams.length >= 1 },
  { id: 'exam14', title: 'Mention', desc: 'Obtenir au moins 14/20 à un examen blanc.', test: (s) => s.exams.some((e) => e.score >= 14) },
  { id: 'algo', title: 'Bilingue', desc: 'Rédiger 5 réponses en pseudo-code.', test: (s) => Object.values(s.ex).filter((e) => (e.draftAlgo ?? '').trim().length > 40).length >= 5 },
  { id: 'bookmark', title: 'Marque-page', desc: 'Mettre un exercice en favori.', test: (s) => Object.values(s.ex).some((e) => e.bookmarked) },
]

/** Returns ids newly unlocked (and records them). Call inside update(). */
export function unlockNew(s: AppState): string[] {
  const out: string[] = []
  for (const a of ACHIEVEMENTS) {
    if (!s.achievements[a.id] && a.test(s)) {
      s.achievements[a.id] = Date.now()
      out.push(a.id)
    }
  }
  return out
}
