import { db } from '@/shared/api'
import { normalizeName, requireName } from '@/shared/lib/text'
import type { Person } from '../model/types'

const persons = () => db.table<Person, string>('persons')

/** Все люди по алфавиту (их сотни, не больше — держим в памяти). */
export async function listPersons(): Promise<Person[]> {
  const list = await persons().toArray()
  return list.sort((a, b) => a.name.localeCompare(b.name, 'ru'))
}

export interface NewPerson {
  readonly shopId: string
  readonly name: string
  readonly phone?: string
}

export async function createPerson(input: NewPerson): Promise<Person> {
  const person: Person = {
    id: crypto.randomUUID(),
    shopId: input.shopId,
    name: requireName(input.name, 'Человек'),
    phone: normalizeName(input.phone ?? ''),
  }
  await db.transaction('rw', ['shops', 'persons'], async () => {
    const shop = await db.table('shops').get(input.shopId)
    if (!shop) throw new Error('Человек: магазин не найден')
    await persons().add(person)
  })
  return person
}
