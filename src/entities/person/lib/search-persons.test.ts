import { describe, expect, it } from 'vitest'
import type { Person } from '../model/types'
import { searchPersons } from './search-persons'

const person = (id: string, name: string, shopId = 's1', phone = ''): Person => ({
  id,
  name,
  shopId,
  phone,
})
const persons = [
  person('1', 'Ахмад ака'),
  person('2', 'Бобур', 's2', '+998 90 123-45-67'),
  person('3', 'Фёдор'),
  person('4', 'Дильшод Ахмадов'),
]
const shops: Record<string, string> = { s1: 'Магазин №14', s2: 'Магазин №7' }
const search = (q: string) =>
  searchPersons(persons, q, (p) => shops[p.shopId] ?? '').map((p) => p.name)

describe('searchPersons', () => {
  it('пустой запрос — ничего', () => {
    expect(search(' ')).toStrictEqual([])
  })

  it('начало имени выше начала слова', () => {
    expect(search('ахмад')).toStrictEqual(['Ахмад ака', 'Дильшод Ахмадов'])
  })

  it('без регистра и «ё», по магазину, по телефону', () => {
    expect(search('федор')).toStrictEqual(['Фёдор'])
    expect(search('№7')).toStrictEqual(['Бобур'])
    expect(search('123-45')).toStrictEqual(['Бобур'])
  })
})
