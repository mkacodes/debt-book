import { describe, expect, it } from 'vitest'
import type { Shop } from '../model/types'
import { searchShops } from './search-shops'

const shop = (id: string, name: string, pavilionId = 'p1', phone = ''): Shop => ({
  id,
  name,
  pavilionId,
  phone,
})

const shops = [
  shop('1', 'Ахмад стройматериалы'),
  shop('2', 'Мир плитки', 'p2', '+998 90 123-45-67'),
  shop('3', 'Дом Ахмада'),
  shop('4', 'Фёдор'),
  shop('5', 'Шахмат'),
]
const pavilions: Record<string, string> = { p1: 'Павильон А', p2: 'Сантехника' }
const names = (list: Shop[]) => list.map((s) => s.name)
const search = (q: string) => names(searchShops(shops, q, (id) => pavilions[id] ?? ''))

describe('searchShops', () => {
  it('пустой запрос — ничего', () => {
    expect(search('  ')).toStrictEqual([])
  })

  it('начало названия выше, чем начало слова, а то — выше вхождения', () => {
    expect(search('ахмад')).toStrictEqual(['Ахмад стройматериалы', 'Дом Ахмада'])
    expect(search('хмат')).toStrictEqual(['Шахмат'])
  })

  it('без регистра и «ё»', () => {
    expect(search('ФЕДОР')).toStrictEqual(['Фёдор'])
  })

  it('по павильону', () => {
    expect(search('сантех')).toStrictEqual(['Мир плитки'])
  })

  it('по цифрам телефона (от трёх цифр)', () => {
    expect(search('123-45')).toStrictEqual(['Мир плитки'])
    expect(search('12')).toStrictEqual([])
  })
})
