import { createEffect, createStore, sample } from 'effector'
import { createPerson, listPersons } from '../api/person-repo'
import type { Person } from './types'

export const loadPersonsFx = createEffect(listPersons)
export const createPersonFx = createEffect(createPerson)

export const $persons = createStore<readonly Person[]>([]).on(
  loadPersonsFx.doneData,
  (_, list) => list,
)

export const $personsById = $persons.map((list) => new Map(list.map((p) => [p.id, p])))

sample({ clock: createPersonFx.done, target: loadPersonsFx })
