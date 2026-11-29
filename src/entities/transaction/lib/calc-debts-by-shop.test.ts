import { describe, expect, it } from 'vitest'
import type { Transaction } from '../model/types'
import { calcDebtsByShop } from './calc-debts-by-shop'

const log: Transaction[] = [
  { id: '1', shopId: 'a', type: 'taken', amount: 100, createdAt: 1 },
  { id: '2', shopId: 'b', type: 'taken', amount: 50, createdAt: 2 },
  { id: '3', shopId: 'a', type: 'payment', amount: 30, createdAt: 3 },
  { id: '4', shopId: 'b', type: 'payment', amount: 80, createdAt: 4 },
  { id: '5', shopId: 'a', type: 'payment', amount: 70, createdAt: 5, cancelledAt: 6 },
]

describe('calcDebtsByShop', () => {
  it('считает долг по каждому магазину отдельно', () => {
    expect(calcDebtsByShop(log)).toStrictEqual(
      new Map([
        ['a', 70],
        ['b', -30],
      ]),
    )
  })

  it('пусто — пустая карта', () => {
    expect(calcDebtsByShop([]).size).toBe(0)
  })
})
