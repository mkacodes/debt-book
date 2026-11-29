import { describe, expect, it } from 'vitest'
import { buildTransaction } from './build-transaction'

describe('buildTransaction', () => {
  it('собирает операцию', () => {
    expect(
      buildTransaction({ type: 'taken', personId: 'p1', amount: 50_000 }, 1000, 'id-1'),
    ).toStrictEqual({
      id: 'id-1',
      personId: 'p1',
      type: 'taken',
      amount: 50_000,
      createdAt: 1000,
    })
  })

  it.each([[0], [-1], [1.5], [Number.NaN]])('сумма %d — ошибка', (amount) => {
    expect(() => buildTransaction({ type: 'payment', personId: 'p1', amount }, 1)).toThrow(
      RangeError,
    )
  })
})
