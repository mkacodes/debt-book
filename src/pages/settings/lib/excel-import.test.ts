import { describe, expect, it } from 'vitest'
import { buildPersonStats, statsOf } from '@/entities/transaction'
import {
  buildImportData,
  EXAMPLE_ROWS,
  IMPORT_HEADERS,
  ImportError,
  parseImportRows,
} from './excel-import'

const header = [...IMPORT_HEADERS]

describe('parseImportRows', () => {
  it('читает строки, пропускает пустые, понимает разные записи долга', () => {
    expect(
      parseImportRows([
        header,
        ['Павильон 1', 'Магазин №14', ' Ахмад  ака ', '+998 90', 1_250_000],
        [],
        ['Павильон 1', 'Магазин №14', 'Бобур', undefined, '-20 000'],
        ['Павильон 1', 'Магазин №7', 'Акмаль', '', '100к'],
        ['Павильон 2', 'Магазин №5', 'Санжар'],
      ]),
    ).toStrictEqual([
      {
        pavilion: 'Павильон 1',
        shop: 'Магазин №14',
        person: 'Ахмад ака',
        phone: '+998 90',
        debt: 1_250_000,
      },
      { pavilion: 'Павильон 1', shop: 'Магазин №14', person: 'Бобур', phone: '', debt: -20_000 },
      { pavilion: 'Павильон 1', shop: 'Магазин №7', person: 'Акмаль', phone: '', debt: 100_000 },
      { pavilion: 'Павильон 2', shop: 'Магазин №5', person: 'Санжар', phone: '', debt: 0 },
    ])
  })

  it('неверный заголовок — подсказка скачать пример', () => {
    expect(() => parseImportRows([['Имя', 'Долг']])).toThrow('Скачайте пример')
  })

  it('ошибки с номерами строк Excel', () => {
    let error: unknown
    try {
      parseImportRows([
        header,
        ['Павильон 1', '', 'Ахмад', '', 1],
        ['Павильон 1', 'Магазин', 'Бобур', '', 'много'],
        ['Павильон 1', 'Магазин', 'Акмаль', '', 1.5],
        ['Павильон 1', 'Магазин', 'Акмаль', '', 1],
        ['Павильон 1', 'магазин', 'акмаль', '', 1],
      ])
    } catch (e) {
      error = e
    }
    expect(error).toBeInstanceOf(ImportError)
    const message = (error as Error).message
    expect(message).toContain('строка 2: нужно заполнить')
    expect(message).toContain('строка 3: не понял долг «много»')
    expect(message).toContain('строка 4: не понял долг')
    expect(message).toContain('строка 6: акмаль (магазин, Павильон 1) уже есть выше')
  })

  it('пустая таблица — ошибка', () => {
    expect(() => parseImportRows([header, []])).toThrow('нет ни одного человека')
  })
})

describe('buildImportData', () => {
  it('объединяет одинаковые павильоны и магазины, долг — операцией', () => {
    let n = 0
    const data = buildImportData(
      [
        { pavilion: 'Павильон 1', shop: 'Магазин №14', person: 'Ахмад', phone: '', debt: 500 },
        { pavilion: 'павильон 1', shop: 'магазин №14', person: 'Бобур', phone: '', debt: -20 },
        { pavilion: 'Павильон 1', shop: 'Магазин №7', person: 'Акмаль', phone: '', debt: 0 },
      ],
      1000,
      () => `id${(n += 1)}`,
    )
    expect(data.pavilions).toHaveLength(1)
    expect(data.shops.map((s) => s.name)).toStrictEqual(['Магазин №14', 'Магазин №7'])
    expect(data.persons).toHaveLength(3)
    expect(data.transactions.map((t) => [t.type, t.amount, t.createdAt, t.note])).toStrictEqual([
      ['taken', 500, 1000, 'Начальный долг'],
      ['payment', 20, 1000, 'Начальная переплата'],
    ])
  })

  it('пример: 3 павильона, 9 магазинов, 18 человек, долги совпадают с таблицей', () => {
    const data = buildImportData(EXAMPLE_ROWS, 1)
    expect([data.pavilions.length, data.shops.length, data.persons.length]).toStrictEqual([
      3, 9, 18,
    ])
    const stats = buildPersonStats(data.transactions)
    const debts = data.persons.map((person) => statsOf(stats, person.id).debt)
    expect(debts).toStrictEqual(EXAMPLE_ROWS.map((r) => r.debt))
  })
})
