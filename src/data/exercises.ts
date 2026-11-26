import type { Exercise } from '../types'
import { EX1 } from './ex1'
import { EX2 } from './ex2'
import { EX3 } from './ex3'
import { EX4 } from './ex4'
import { EX5 } from './ex5'
import { DAILY_ALL } from './daily'

/** Core library: exercises attached to the 26 chapters. */
export const EXERCISES: Exercise[] = [...EX1, ...EX2, ...EX3, ...EX4, ...EX5]

/** Everything addressable by id (library + daily challenges). */
export const ALL_EXERCISES: Exercise[] = [...EXERCISES, ...DAILY_ALL]

const byId = new Map(ALL_EXERCISES.map((e) => [e.id, e]))
export const exerciseById = (id: string) => byId.get(id)

export const exercisesOfChapter = (chapterId: string) => EXERCISES.filter((e) => e.chapter === chapterId)
