import { searchKey } from '@/shared/lib/text'
import type { Person } from '../model/types'

/**
 * Поиск человека по имени, телефону или названию его магазина.
 * Без учёта регистра и «ё». Совпадение с начала имени — выше.
 */
export function searchPersons(
  persons: readonly Person[],
  query: string,
  placeOf: (person: Person) => string = () => '',
): Person[] {
  const q = searchKey(query)
  if (q === '') return []
  const digits = q.replace(/\D/g, '')

  const scored: { person: Person; score: number }[] = []
  for (const person of persons) {
    const name = searchKey(person.name)
    let score = -1
    if (name.startsWith(q)) score = 0
    else if (name.split(' ').some((word) => word.startsWith(q))) score = 1
    else if (name.includes(q)) score = 2
    else if (searchKey(placeOf(person)).includes(q)) score = 3
    else if (digits.length >= 3 && person.phone.replace(/\D/g, '').includes(digits)) score = 4
    if (score >= 0) scored.push({ person, score })
  }
  return scored
    .sort((a, b) => a.score - b.score || a.person.name.localeCompare(b.person.name, 'ru'))
    .map(({ person }) => person)
}
