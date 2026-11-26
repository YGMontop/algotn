// Quality gate: every reference solution must pass every test; every starter must NOT pass them all;
// ids must be unique; hints/pseudocode present. Run: npx tsx scripts/validate-exercises.mjs [id-filter]
import { makeRunner } from './py-node.mjs'
import { ALL_EXERCISES } from '../src/data/exercises.ts'
import { CHAPTERS } from '../src/data/curriculum.ts'
import { runTests } from '../src/engine/evaluate.ts'

const filter = process.argv[2]
const run = await makeRunner()
let bad = 0
const seen = new Set()
const chIds = new Set([...CHAPTERS.map((c) => c.id), 'daily'])

for (const ex of ALL_EXERCISES) {
  if (filter && !ex.id.startsWith(filter)) continue
  const problems = []
  if (seen.has(ex.id)) problems.push('id dupliqué')
  seen.add(ex.id)
  if (!chIds.has(ex.chapter)) problems.push('chapitre inconnu ' + ex.chapter)
  if (ex.tests.length < 3 && ex.tests.some((t) => t.input !== '')) problems.push('moins de 3 tests')
  if (!ex.tests.some((t) => t.hidden) && ex.tests.length > 2) problems.push('aucun test caché')
  if (!ex.pseudo || ex.hints.some((h) => !h)) problems.push('pseudo/hints manquants')

  const sol = await runTests(ex, ex.solution, run)
  const fails = sol.filter((r) => !r.passed)
  for (const f of fails) {
    problems.push(`SOLUTION échoue test ${f.index + 1}\n      entrée=${JSON.stringify(f.input)}\n      attendu=${JSON.stringify(f.expected)}\n      obtenu =${JSON.stringify(f.actual)} ${f.error ?? ''}`)
  }
  const st = await runTests(ex, ex.starter, run)
  if (st.every((r) => r.passed)) problems.push('le code de départ réussit déjà tous les tests')

  if (problems.length) {
    bad++
    console.log(`✗ ${ex.id}`)
    for (const p of problems) console.log('   -', p)
  }
}
console.log(`\n${ALL_EXERCISES.length} exercices vérifiés, ${bad} avec problèmes`)
process.exit(bad ? 1 : 0)
