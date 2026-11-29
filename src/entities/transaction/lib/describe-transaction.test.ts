import { describe, expect, it } from 'vitest'
import { describeTransaction } from './describe-transaction'

const base = { id: '1', shopId: 's', amount: 1, createdAt: 1 }

describe('describeTransaction', () => {
  it.each([
    [{ ...base, type: 'payment' as const }, 'Оплата'],
    [{ ...base, type: 'taken' as const }, 'Взял товар'],
    [{ ...base, type: 'taken' as const, product: 'Рис' }, 'Взял: Рис'],
    [
      { ...base, type: 'taken' as const, product: 'Рис', quantity: '2 мешка' },
      'Взял: Рис, 2 мешка',
    ],
    [{ ...base, type: 'taken' as const, quantity: '5 кг' }, 'Взял: 5 кг'],
  ])('%j → %s', (transaction, expected) => {
    expect(describeTransaction(transaction)).toBe(expected)
  })
})
