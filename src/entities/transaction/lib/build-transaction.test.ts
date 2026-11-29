import { describe, expect, it } from 'vitest'
import { buildTransaction } from './build-transaction'

describe('buildTransaction', () => {
  it('оплата: только нужные поля', () => {
    expect(
      buildTransaction({ type: 'payment', shopId: 's1', amount: 50_000 }, 1000, 'id-1'),
    ).toStrictEqual({ id: 'id-1', shopId: 's1', type: 'payment', amount: 50_000, createdAt: 1000 })
  })

  it('взял: товар и количество чистятся, сотрудник сохраняется', () => {
    expect(
      buildTransaction(
        {
          type: 'taken',
          shopId: 's1',
          employeeId: 'e1',
          amount: 300_000,
          product: '  Рис  девзира ',
          quantity: ' 2 мешка',
        },
        1000,
        'id-2',
      ),
    ).toStrictEqual({
      id: 'id-2',
      shopId: 's1',
      employeeId: 'e1',
      type: 'taken',
      amount: 300_000,
      createdAt: 1000,
      product: 'Рис девзира',
      quantity: '2 мешка',
    })
  })

  it('пустые товар/количество/сотрудник не сохраняются', () => {
    const t = buildTransaction(
      { type: 'taken', shopId: 's1', employeeId: '', amount: 1, product: ' ', quantity: '' },
      1,
    )
    expect(t).not.toHaveProperty('product')
    expect(t).not.toHaveProperty('quantity')
    expect(t).not.toHaveProperty('employeeId')
  })

  it.each([[0], [-1], [1.5], [Number.NaN]])('сумма %d — ошибка', (amount) => {
    expect(() => buildTransaction({ type: 'payment', shopId: 's1', amount }, 1)).toThrow(RangeError)
  })
})
