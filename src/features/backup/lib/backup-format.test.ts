import { describe, expect, it } from 'vitest'
import { BackupError, makeBackup, parseBackup } from './backup-format'
import type { BackupData } from './backup-format'

const data: BackupData = {
  pavilions: [{ id: 'p', name: 'Павильон 1' }],
  shops: [{ id: 's', pavilionId: 'p', name: 'Магазин №14' }],
  persons: [{ id: 'h', shopId: 's', name: 'Ахмад ака', phone: '' }],
  transactions: [
    { id: 't1', personId: 'h', type: 'taken', amount: 300_000, createdAt: 1, note: 'Рис' },
    { id: 't2', personId: 'h', type: 'payment', amount: 100_000, createdAt: 2, cancelledAt: 3 },
  ],
}

const json = (value: unknown) => JSON.stringify(value)
const withData = (patch: Partial<Record<keyof BackupData, unknown>>) =>
  json({ ...makeBackup(data, 10), data: { ...data, ...patch } })

describe('parseBackup v2', () => {
  it('туда и обратно без потерь', () => {
    const backup = makeBackup(data, 10)
    expect(parseBackup(json(backup))).toStrictEqual(backup)
  })

  it('лишние поля отбрасываются', () => {
    const parsed = parseBackup(withData({ pavilions: [{ id: 'p', name: 'Павильон 1', junk: 1 }] }))
    expect(parsed.data.pavilions).toStrictEqual([{ id: 'p', name: 'Павильон 1' }])
  })

  it.each([
    ['не JSON', '{oops', 'не JSON'],
    ['чужой файл', json({ hello: 1 }), 'не файл бэкапа'],
    ['другая версия', json({ ...makeBackup(data, 1), version: 3 }), 'версия'],
  ])('%s', (_, input, message) => {
    expect(() => parseBackup(input)).toThrow(message)
  })

  it.each<[string, Partial<Record<keyof BackupData, unknown>>, string]>([
    ['нет списка', { persons: null }, 'persons'],
    ['повтор id', { pavilions: [data.pavilions[0], data.pavilions[0]] }, 'повторяется'],
    ['магазин без павильона', { shops: [{ id: 's', pavilionId: 'x', name: 'A' }] }, 'павильон'],
    ['человек без магазина', { persons: [{ id: 'h', shopId: 'x', name: 'A' }] }, 'магазин'],
    [
      'операция без человека',
      { transactions: [{ id: 't', personId: 'x', type: 'taken', amount: 1, createdAt: 1 }] },
      'человек',
    ],
    [
      'дробная сумма',
      { transactions: [{ id: 't', personId: 'h', type: 'payment', amount: 1.5, createdAt: 1 }] },
      'сумма',
    ],
    [
      'неизвестный тип',
      { transactions: [{ id: 't', personId: 'h', type: 'gift', amount: 1, createdAt: 1 }] },
      'тип',
    ],
  ])('отказ: %s', (_, patch, message) => {
    expect(() => parseBackup(withData(patch))).toThrow(BackupError)
    expect(() => parseBackup(withData(patch))).toThrow(message)
  })
})

describe('parseBackup v1 (старый формат)', () => {
  it('сотрудники становятся людьми, операции — их долгами', () => {
    const v1 = {
      format: 'debt-book-backup',
      version: 1,
      exportedAt: 5,
      data: {
        pavilions: [{ id: 'p', name: 'П1' }],
        shops: [{ id: 's', pavilionId: 'p', name: 'Ахмад', phone: '+998' }],
        employees: [{ id: 'e', shopId: 's', name: 'Акмаль' }],
        transactions: [
          { id: 't1', shopId: 's', employeeId: 'e', type: 'taken', amount: 100, createdAt: 1 },
          { id: 't2', shopId: 's', type: 'payment', amount: 30, createdAt: 2, product: 'x' },
        ],
      },
    }
    const parsed = parseBackup(json(v1))
    expect(parsed.version).toBe(2)
    expect(parsed.data.shops).toStrictEqual([{ id: 's', pavilionId: 'p', name: 'Ахмад' }])
    expect(parsed.data.persons.map((p) => [p.name, p.phone])).toStrictEqual([
      ['Акмаль', ''],
      ['Ахмад', '+998'],
    ])
    expect(parsed.data.transactions[0]?.personId).toBe('e')
    expect(parsed.data.transactions[1]?.note).toBe('x')
  })

  it('битый v1 — понятная ошибка', () => {
    const v1 = { format: 'debt-book-backup', version: 1, exportedAt: 5, data: { pavilions: [] } }
    expect(() => parseBackup(json(v1))).toThrow('shops')
  })
})
