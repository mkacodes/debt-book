import { describe, expect, it } from 'vitest'
import type { Transaction } from '@/entities/transaction'
import { buildDailyReport } from './build-report'

const range = { from: 1000, to: 2000 }
const pavilions = [
  { id: 'pb', name: 'Б-павильон' },
  { id: 'pa', name: 'А-павильон' },
  { id: 'empty', name: 'Пустой' },
]
const shops = [
  { id: 's2', pavilionId: 'pa', name: 'Бобур', phone: '' },
  { id: 's1', pavilionId: 'pa', name: 'Ахмад', phone: '' },
  { id: 's3', pavilionId: 'pb', name: 'Сардор', phone: '' },
]

let n = 0
const tx = (
  shopId: string,
  type: 'taken' | 'payment',
  amount: number,
  createdAt: number,
  cancelledAt?: number,
): Transaction => ({
  id: String((n += 1)),
  shopId,
  type,
  amount,
  createdAt,
  ...(cancelledAt === undefined ? {} : { cancelledAt }),
})

const transactions = [
  tx('s1', 'taken', 500_000, 100), // вчера
  tx('s1', 'payment', 100_000, 1100), // сегодня
  tx('s1', 'taken', 200_000, 1200), // сегодня
  tx('s1', 'taken', 999_000, 1300, 1400), // сегодня, но отменена
  tx('s2', 'payment', 50_000, 1500), // переплата
  tx('s3', 'taken', 70_000, 2500), // завтра — не влияет
]

describe('buildDailyReport', () => {
  const report = buildDailyReport({ pavilions, shops, transactions, range })

  it('павильоны и магазины по алфавиту, пустые павильоны пропущены', () => {
    expect(report.pavilions.map((p) => p.pavilionName)).toStrictEqual(['А-павильон', 'Б-павильон'])
    expect(report.pavilions[0]?.rows.map((r) => r.shopName)).toStrictEqual(['Ахмад', 'Бобур'])
  })

  it('взято/оплачено за день и текущий долг без отменённых', () => {
    expect(report.pavilions[0]?.rows).toStrictEqual([
      { shopId: 's1', shopName: 'Ахмад', takenToday: 200_000, paidToday: 100_000, debt: 600_000 },
      { shopId: 's2', shopName: 'Бобур', takenToday: 0, paidToday: 50_000, debt: -50_000 },
    ])
  })

  it('итоги по павильону и общий', () => {
    expect(report.pavilions[0]?.total).toStrictEqual({
      takenToday: 200_000,
      paidToday: 150_000,
      debt: 550_000,
    })
    expect(report.pavilions[1]?.rows[0]).toMatchObject({ takenToday: 0, debt: 0 })
    expect(report.total).toStrictEqual({ takenToday: 200_000, paidToday: 150_000, debt: 550_000 })
  })

  it('пустая база — пустой отчёт', () => {
    expect(buildDailyReport({ pavilions: [], shops: [], transactions: [], range })).toStrictEqual({
      pavilions: [],
      total: { takenToday: 0, paidToday: 0, debt: 0 },
    })
  })
})
