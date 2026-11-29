import { describe, expect, it } from 'vitest'
import { BackupError, makeBackup, parseBackup } from './backup-format'
import type { BackupData } from './backup-format'

const data: BackupData = {
  pavilions: [{ id: 'p', name: 'П1' }],
  shops: [{ id: 's', pavilionId: 'p', name: 'Ахмад', phone: '' }],
  employees: [{ id: 'e', shopId: 's', name: 'Акмаль' }],
  transactions: [
    {
      id: 't1',
      shopId: 's',
      employeeId: 'e',
      type: 'taken',
      product: 'Рис',
      quantity: '2 мешка',
      amount: 300_000,
      createdAt: 1,
    },
    { id: 't2', shopId: 's', type: 'payment', amount: 100_000, createdAt: 2, cancelledAt: 3 },
  ],
}

const json = (value: unknown) => JSON.stringify(value)
const withData = (patch: Partial<Record<keyof BackupData, unknown>>) =>
  json({ ...makeBackup(data, 10), data: { ...data, ...patch } })

describe('parseBackup', () => {
  it('туда и обратно без потерь', () => {
    const backup = makeBackup(data, 10)
    expect(parseBackup(json(backup))).toStrictEqual(backup)
  })

  it('лишние поля отбрасываются', () => {
    const parsed = parseBackup(withData({ pavilions: [{ id: 'p', name: 'П1', junk: 1 }] }))
    expect(parsed.data.pavilions).toStrictEqual([{ id: 'p', name: 'П1' }])
  })

  it.each([
    ['не JSON', '{oops', 'не JSON'],
    ['чужой файл', json({ hello: 1 }), 'не файл бэкапа'],
    ['другая версия', json({ ...makeBackup(data, 1), version: 2 }), 'версия'],
  ])('%s', (_, input, message) => {
    expect(() => parseBackup(input)).toThrow(message)
  })

  it.each<[string, Partial<Record<keyof BackupData, unknown>>, string]>([
    ['нет списка', { shops: null }, 'shops'],
    ['повтор id', { pavilions: [data.pavilions[0], data.pavilions[0]] }, 'повторяется'],
    ['магазин без павильона', { shops: [{ ...data.shops[0], pavilionId: 'x' }] }, 'павильон'],
    ['сотрудник без магазина', { employees: [{ id: 'e', shopId: 'x', name: 'A' }] }, 'магазин'],
    [
      'дробная сумма',
      { transactions: [{ id: 't', shopId: 's', type: 'payment', amount: 1.5, createdAt: 1 }] },
      'сумма',
    ],
    [
      'сумма строкой',
      { transactions: [{ id: 't', shopId: 's', type: 'payment', amount: '100', createdAt: 1 }] },
      'сумма',
    ],
    [
      'неизвестный тип',
      { transactions: [{ id: 't', shopId: 's', type: 'gift', amount: 1, createdAt: 1 }] },
      'тип',
    ],
    [
      'сотрудник другого магазина',
      {
        shops: [...data.shops, { id: 's2', pavilionId: 'p', name: 'B', phone: '' }],
        transactions: [
          { id: 't', shopId: 's2', employeeId: 'e', type: 'payment', amount: 1, createdAt: 1 },
        ],
      },
      'сотрудник',
    ],
  ])('отказ: %s', (_, patch, message) => {
    let error: unknown
    try {
      parseBackup(withData(patch))
    } catch (e) {
      error = e
    }
    expect(error).toBeInstanceOf(BackupError)
    expect((error as Error).message).toContain(message)
  })
})
