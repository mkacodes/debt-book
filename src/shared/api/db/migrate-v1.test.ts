import { describe, expect, it } from 'vitest'
import { migrateV1 } from './migrate-v1'

describe('migrateV1', () => {
  const result = migrateV1(
    {
      shops: [
        { id: 's1', pavilionId: 'p', name: 'Ахмад', phone: '+998 90' },
        { id: 's2', pavilionId: 'p', name: 'Бобур', phone: '' },
      ],
      employees: [{ id: 'e1', shopId: 's1', name: 'Акмаль' }],
      transactions: [
        {
          id: 't1',
          shopId: 's1',
          employeeId: 'e1',
          type: 'taken',
          amount: 100,
          createdAt: 1,
          product: 'Рис',
          quantity: '2 мешка',
        },
        { id: 't2', shopId: 's1', type: 'payment', amount: 30, createdAt: 2 },
        { id: 't3', shopId: 's1', type: 'taken', amount: 5, createdAt: 3, cancelledAt: 4 },
        { id: 't4', shopId: 's2', employeeId: 'e1', type: 'taken', amount: 7, createdAt: 5 },
      ],
    },
    (() => {
      let n = 0
      return () => `new-${(n += 1)}`
    })(),
  )

  it('сотрудники становятся людьми, у магазинов нет телефона', () => {
    expect(result.shops).toStrictEqual([
      { id: 's1', pavilionId: 'p', name: 'Ахмад' },
      { id: 's2', pavilionId: 'p', name: 'Бобур' },
    ])
    expect(result.persons).toStrictEqual([
      { id: 'e1', shopId: 's1', name: 'Акмаль', phone: '' },
      { id: 'new-1', shopId: 's1', name: 'Ахмад', phone: '+998 90' },
      { id: 'new-2', shopId: 's2', name: 'Бобур', phone: '' },
    ])
  })

  it('операции переходят к людям, товар — в примечание, отмена сохраняется', () => {
    expect(result.transactions).toStrictEqual([
      { id: 't1', personId: 'e1', type: 'taken', amount: 100, createdAt: 1, note: 'Рис, 2 мешка' },
      { id: 't2', personId: 'new-1', type: 'payment', amount: 30, createdAt: 2 },
      { id: 't3', personId: 'new-1', type: 'taken', amount: 5, createdAt: 3, cancelledAt: 4 },
      // сотрудник чужого магазина — операция остаётся у своего магазина
      { id: 't4', personId: 'new-2', type: 'taken', amount: 7, createdAt: 5 },
    ])
  })

  it('долг магазина не меняется: сумма долгов его людей', () => {
    const debt = (ids: string[]) =>
      result.transactions
        .filter((t) => ids.includes(t.personId) && t.cancelledAt === undefined)
        .reduce((sum, t) => sum + (t.type === 'taken' ? t.amount : -t.amount), 0)
    expect(debt(['e1', 'new-1'])).toBe(100 - 30 + 0) // t4 ушла к s2
    expect(debt(['new-2'])).toBe(7)
  })
})
