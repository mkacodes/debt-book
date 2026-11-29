import { read, utils } from 'xlsx'
import { describe, expect, it } from 'vitest'
import type { DailyReport } from './build-report'
import { buildWorkbook } from './build-workbook'

const report: DailyReport = {
  pavilions: [
    {
      pavilionId: 'p1',
      pavilionName: 'Павильон 1',
      rows: [
        { shopId: 'a', shopName: 'Ахмад', takenToday: 200_000, paidToday: 100_000, debt: 600_000 },
        { shopId: 'b', shopName: 'Бобур', takenToday: 0, paidToday: 50_000, debt: -50_000 },
      ],
      total: { takenToday: 200_000, paidToday: 150_000, debt: 550_000 },
    },
    {
      pavilionId: 'p2',
      pavilionName: 'Сводка',
      rows: [{ shopId: 'c', shopName: 'Сардор', takenToday: 1, paidToday: 0, debt: 1 }],
      total: { takenToday: 1, paidToday: 0, debt: 1 },
    },
  ],
  total: { takenToday: 200_001, paidToday: 150_000, debt: 550_001 },
}

describe('buildWorkbook', () => {
  const workbook = read(buildWorkbook(report, '29.11.2026'), { type: 'array', cellNF: true })

  it('сводка + лист на каждый павильон, имена листов уникальны', () => {
    expect(workbook.SheetNames).toStrictEqual(['Сводка', 'Павильон 1', 'Сводка (2)'])
  })

  it('лист павильона: заголовок, шапка, магазины, итог', () => {
    const sheet = workbook.Sheets['Павильон 1']
    if (!sheet) throw new Error('нет листа')
    const rows = utils.sheet_to_json<unknown[]>(sheet, { header: 1, blankrows: false })
    expect(rows).toStrictEqual([
      ['Павильон 1 — 29.11.2026'],
      ['Магазин', 'Взято сегодня', 'Оплачено сегодня', 'Текущий долг'],
      ['Ахмад', 200_000, 100_000, 600_000],
      ['Бобур', 0, 50_000, -50_000],
      ['Итого по павильону', 200_000, 150_000, 550_000],
    ])
    expect(sheet['D5']?.z).toContain('переплата')
  })

  it('сводка: итог по каждому павильону и общий', () => {
    const sheet = workbook.Sheets['Сводка']
    if (!sheet) throw new Error('нет листа')
    const rows = utils.sheet_to_json<unknown[]>(sheet, { header: 1, blankrows: false })
    expect(rows.slice(2)).toStrictEqual([
      ['Павильон 1', 200_000, 150_000, 550_000],
      ['Сводка', 1, 0, 1],
      ['Итого', 200_001, 150_000, 550_001],
    ])
  })
})
