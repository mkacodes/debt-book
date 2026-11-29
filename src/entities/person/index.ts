export type { Person } from './model/types'
export type { NewPerson } from './api/person-repo'
export { searchPersons } from './lib/search-persons'
export { $persons, $personsById, createPersonFx, loadPersonsFx } from './model/persons'
