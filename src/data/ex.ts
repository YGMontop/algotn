import type { Exercise, ExDef } from '../types'

const DEFAULT_MIN: Record<number, number> = { 1: 5, 2: 8, 3: 12, 4: 20, 5: 30 }

/** Expands the compact authoring format into the full Exercise schema. */
export function ex(d: ExDef): Exercise {
  const vis = d.vis ?? 2
  return {
    id: d.id,
    chapter: d.ch,
    title: d.title,
    level: d.lv,
    skill: d.sk ?? (d.lv <= 1 ? 'comprendre' : d.lv === 2 ? 'utiliser' : 'combiner'),
    concepts: d.c,
    statement: d.q,
    inputSpec: d.in ?? 'Aucune donnée.',
    outputSpec: d.out ?? 'Voir énoncé.',
    constraints: d.k ?? [],
    tests: d.t.map(([input, expected], i) => ({ input, expected, hidden: i >= vis })),
    starter: d.start.replace(/^\n/, ''),
    harness: d.harness,
    hints: d.h,
    solution: d.sol.replace(/^\n/, ''),
    pseudo: d.ps.replace(/^\n/, ''),
    explanation: d.why,
    extra: d.extra,
    minutes: d.min ?? DEFAULT_MIN[d.lv],
  }
}
