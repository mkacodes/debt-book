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
        {
          personId: 'a',
          personName: 'Ахмад ака',
          shopName: 'Магазин №14',
          takenToday: 200_000,
          paidToday: 100_000,
          debt: 600_000,
        },
        {
          personId: 'b',
          personName: 'Бобур',
          shopName: 'Магазин №14',
          takenToday: 0,
          paidToday: 50_000,
          debt: -50_000,
        },
      ],
      total: { takenToday: 200_000, paidToday: 150_000, debt: 550_000 },
    },
    {
      pavilionId: 'p2',
      pavilionName: 'Павильон 1',
      rows: [],
      total: { takenToday: 0, paidToday: 0, debt: 0 },
    },
  ],
  total: { takenToday: 200_000, paidToday: 150_000, debt: 550_000 },
}

const rowsOf = (buffer: ArrayBuffer, sheetName: string) => {
  const sheet = read(buffer, { type: 'array' }).Sheets[sheetName]
  if (!sheet) throw new Error(`нет листа ${sheetName}`)
  return utils.sheet_to_json<unknown[]>(sheet, { header: 1, blankrows: false })
}

describe('buildWorkbook', () => {
  const buffer = buildWorkbook(report, '29.11.2026')

  it('один файл, лист на каждый павильон (имена уникальны)', () => {
    expect(read(buffer, { type: 'array' }).SheetNames).toStrictEqual([
      'Павильон 1',
      'Павильон 1 (2)',
    ])
  })

  it('в листе — люди с магазином и итог по павильону', () => {
    expect(rowsOf(buffer, 'Павильон 1')).toStrictEqual([
      ['Павильон 1 — 29.11.2026'],
      ['Магазин', 'Человек', 'Дали в долг сегодня', 'Оплатили сегодня', 'Текущий долг'],
      ['Магазин №14', 'Ахмад ака', 200_000, 100_000, 600_000],
      ['Магазин №14', 'Бобур', 0, 50_000, -50_000],
      ['Итого по павильону', '', 200_000, 150_000, 550_000],
    ])
    const sheet = read(buffer, { type: 'array', cellNF: true }).Sheets['Павильон 1']
    expect(sheet?.['E5']?.z).toContain('переплата')
  })

  it('без павильонов — файл всё равно валидный', () => {
    const empty = buildWorkbook({ pavilions: [], total: report.total }, 'x')
    expect(read(empty, { type: 'array' }).SheetNames).toStrictEqual(['Отчёт'])
  })
})
