import { describe, expect, it } from 'vitest'
import type { Transaction } from '@/entities/transaction'
import { buildDailyReport } from './build-report'

const range = { from: 1000, to: 2000 }
const pavilions = [
  { id: 'pb', name: 'Павильон 2' },
  { id: 'pa', name: 'Павильон 1' },
  { id: 'empty', name: 'Павильон 10' },
]
const shops = [
  { id: 's14', pavilionId: 'pa', name: 'Магазин №14' },
  { id: 's7', pavilionId: 'pa', name: 'Магазин №7' },
  { id: 's3', pavilionId: 'pb', name: 'Магазин №3' },
]
const persons = [
  { id: 'h1', shopId: 's14', name: 'Бобур', phone: '' },
  { id: 'h2', shopId: 's14', name: 'Ахмад ака', phone: '' },
  { id: 'h3', shopId: 's7', name: 'Дильшод', phone: '' },
  { id: 'h4', shopId: 's3', name: 'Сардор', phone: '' },
]

let n = 0
const tx = (
  personId: string,
  type: 'taken' | 'payment',
  amount: number,
  createdAt: number,
  cancelledAt?: number,
): Transaction => ({
  id: String((n += 1)),
  personId,
  type,
  amount,
  createdAt,
  ...(cancelledAt === undefined ? {} : { cancelledAt }),
})

const transactions = [
  tx('h2', 'taken', 500_000, 100), // вчера
  tx('h2', 'payment', 100_000, 1100), // сегодня
  tx('h2', 'taken', 200_000, 1200), // сегодня
  tx('h2', 'taken', 999_000, 1300, 1400), // сегодня, но отменена
  tx('h1', 'payment', 50_000, 1500), // переплата
  tx('h4', 'taken', 70_000, 2500), // завтра — не влияет
]

describe('buildDailyReport', () => {
  const report = buildDailyReport({ pavilions, shops, persons, transactions, range })

  it('все павильоны по порядку номеров, люди — по магазину, затем по имени', () => {
    expect(report.pavilions.map((p) => p.pavilionName)).toStrictEqual([
      'Павильон 1',
      'Павильон 2',
      'Павильон 10',
    ])
    expect(report.pavilions[0]?.rows.map((r) => [r.shopName, r.personName])).toStrictEqual([
      ['Магазин №7', 'Дильшод'],
      ['Магазин №14', 'Ахмад ака'],
      ['Магазин №14', 'Бобур'],
    ])
    expect(report.pavilions[2]?.rows).toStrictEqual([])
  })

  it('дали в долг / оплатили за день и текущий долг без отменённых', () => {
    const rows = report.pavilions[0]?.rows ?? []
    expect(rows.find((r) => r.personId === 'h2')).toMatchObject({
      takenToday: 200_000,
      paidToday: 100_000,
      debt: 600_000,
    })
    expect(rows.find((r) => r.personId === 'h1')).toMatchObject({
      paidToday: 50_000,
      debt: -50_000,
    })
    expect(report.pavilions[1]?.rows[0]).toMatchObject({ takenToday: 0, debt: 0 })
  })

  it('итоги по павильону и общий', () => {
    expect(report.pavilions[0]?.total).toStrictEqual({
      takenToday: 200_000,
      paidToday: 150_000,
      debt: 550_000,
    })
    expect(report.total).toStrictEqual({ takenToday: 200_000, paidToday: 150_000, debt: 550_000 })
  })
})
