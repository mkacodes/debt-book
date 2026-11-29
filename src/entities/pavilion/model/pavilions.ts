import { createEffect, createStore, sample } from 'effector'
import { createPavilion, listPavilions } from '../api/pavilion-repo'
import type { Pavilion } from './types'

export const loadPavilionsFx = createEffect(listPavilions)
export const createPavilionFx = createEffect(createPavilion)

export const $pavilions = createStore<readonly Pavilion[]>([]).on(
  loadPavilionsFx.doneData,
  (_, list) => list,
)

export const $pavilionsById = $pavilions.map((list) => new Map(list.map((p) => [p.id, p])))

// Dexie — источник правды: после записи перечитываем, а не дописываем в стор руками.
sample({ clock: createPavilionFx.done, target: loadPavilionsFx })
