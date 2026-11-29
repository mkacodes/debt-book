import { describe, expect, it } from 'vitest'
import type { Transaction } from '../model/types'
import { findLastPayment, summarizeTransactions } from './summarize'

const log: Transaction[] = [
  { id: '1', shopId: 'a', type: 'taken', amount: 500, createdAt: 5 },
  { id: '2', shopId: 'b', type: 'taken', amount: 300, createdAt: 15 },
  { id: '3', shopId: 'a', type: 'payment', amount: 100, createdAt: 16 },
  { id: '4', shopId: 'a', type: 'payment', amount: 50, createdAt: 17, cancelledAt: 18 },
  { id: '5', shopId: 'b', type: 'payment', amount: 20, createdAt: 30 },
]

describe('summarizeTransactions', () => {
  it('общий долг и движение за день без отменённых', () => {
    expect(summarizeTransactions(log, { from: 10, to: 20 })).toStrictEqual({
      debt: 680,
      takenToday: 300,
      paidToday: 100,
    })
  })
})

describe('findLastPayment', () => {
  it('самая поздняя не отменённая оплата', () => {
    expect(findLastPayment(log)?.id).toBe('5')
    expect(findLastPayment(log.slice(0, 2))).toBeUndefined()
  })
})
