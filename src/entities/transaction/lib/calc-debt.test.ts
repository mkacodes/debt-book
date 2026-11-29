import { describe, expect, it } from 'vitest'
import type { PaymentTransaction, TakenTransaction, Transaction } from '../model/types'
import { calcDebt, debtStatus } from './calc-debt'

let seq = 0

function taken(amount: number, extra: Partial<TakenTransaction> = {}): TakenTransaction {
  seq += 1
  return { id: `t${seq}`, shopId: 'shop-1', type: 'taken', amount, createdAt: seq, ...extra }
}

function payment(amount: number, extra: Partial<PaymentTransaction> = {}): PaymentTransaction {
  seq += 1
  return { id: `p${seq}`, shopId: 'shop-1', type: 'payment', amount, createdAt: seq, ...extra }
}

describe('calcDebt', () => {
  it('нет операций — долга нет', () => {
    expect(calcDebt([])).toBe(0)
  })

  it('только «взял» — долг равен сумме', () => {
    expect(calcDebt([taken(150_000), taken(80_000)])).toBe(230_000)
  })

  it('взял минус оплатил, частями', () => {
    const log = [taken(300_000), payment(100_000), payment(50_000), taken(20_000), payment(10_000)]
    expect(calcDebt(log)).toBe(160_000)
  })

  it('порядок операций не влияет на результат', () => {
    const log = [payment(50_000), taken(200_000), payment(20_000)]
    expect(calcDebt(log)).toBe(calcDebt([...log].reverse()))
  })

  it('отменённые операции не учитываются — ни «взял», ни оплата', () => {
    const log = [
      taken(300_000),
      taken(999_000, { cancelledAt: 100 }),
      payment(100_000),
      payment(50_000, { cancelledAt: 200 }),
    ]
    expect(calcDebt(log)).toBe(200_000)
  })

  it('все операции отменены — долга нет', () => {
    expect(calcDebt([taken(100_000, { cancelledAt: 1 }), payment(5_000, { cancelledAt: 2 })])).toBe(
      0,
    )
  })

  it('переплата — отрицательный долг', () => {
    expect(calcDebt([taken(100_000), payment(120_000)])).toBe(-20_000)
  })

  it('большие суммы считаются точно', () => {
    const log = [taken(5_000_000_000), taken(1), payment(2_500_000_000)]
    expect(calcDebt(log)).toBe(2_500_000_001)
  })

  it('product, quantity и employeeId не влияют на долг', () => {
    const log = [taken(50_000, { product: 'рис', quantity: '2 мешка', employeeId: 'emp-1' })]
    expect(calcDebt(log)).toBe(50_000)
  })

  it.each([[1.5], [-100], [Number.NaN], [Number.POSITIVE_INFINITY]])(
    'битая сумма %d — ошибка, а не неверный долг',
    (amount) => {
      expect(() => calcDebt([taken(100_000), payment(amount)])).toThrow(RangeError)
    },
  )

  it('битая сумма в отменённой операции — тоже ошибка', () => {
    expect(() => calcDebt([taken(0.5, { cancelledAt: 1 })])).toThrow(RangeError)
  })

  it('неизвестный тип операции (например, из испорченного бэкапа) — ошибка', () => {
    const broken = { ...taken(100), type: 'gift' } as unknown as Transaction
    expect(() => calcDebt([broken])).toThrow(TypeError)
  })

  it('переполнение безопасных целых — ошибка', () => {
    const huge = taken(Number.MAX_SAFE_INTEGER)
    expect(() => calcDebt([huge, taken(Number.MAX_SAFE_INTEGER)])).toThrow(RangeError)
  })
})

describe('debtStatus', () => {
  it('положительное число — долг', () => {
    expect(debtStatus(160_000)).toEqual({ kind: 'debt', amount: 160_000 })
  })

  it('отрицательное число — переплата с положительной суммой', () => {
    expect(debtStatus(-20_000)).toEqual({ kind: 'overpaid', amount: 20_000 })
  })

  it('ноль — долга нет', () => {
    expect(debtStatus(0)).toEqual({ kind: 'settled' })
  })

  it('-0 тоже «долга нет»', () => {
    expect(debtStatus(-0)).toEqual({ kind: 'settled' })
  })

  it.each([[1.5], [Number.NaN]])('не целое %d — ошибка', (value) => {
    expect(() => debtStatus(value)).toThrow(RangeError)
  })
})
