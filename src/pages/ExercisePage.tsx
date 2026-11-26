import { Link, useParams } from 'react-router-dom'
import { exerciseById, exercisesOfChapter } from '../data/exercises'
import { ExerciseWorkspace } from '../components/ExerciseWorkspace'
import { Empty } from '../components/ui'

export function ExercisePage() {
  const { id } = useParams()
  const ex = id ? exerciseById(id) : undefined
  if (!ex) return <Empty>Exercice introuvable. <Link to="/practice" className="underline">Retour à la liste</Link></Empty>
  const siblings = exercisesOfChapter(ex.chapter)
  const next = siblings[siblings.findIndex((e) => e.id === ex.id) + 1]
  return <ExerciseWorkspace key={ex.id} ex={ex} nextHref={next ? `/exercise/${next.id}` : `/learn/${ex.chapter}`} />
}
