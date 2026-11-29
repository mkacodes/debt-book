import { describe, expect, it } from 'vitest'
import { calcDebtsByShop } from '@/entities/transaction'
import { isMoney } from '@/shared/lib/money'
import { buildDemoData } from './build-demo-data'

const now = new Date(2026, 10, 29, 15, 0).getTime()
const startOfToday = new Date(2026, 10, 29).getTime()

describe('buildDemoData', () => {
  const data = buildDemoData(now)
  const debts = calcDebtsByShop(data.transactions)
  const debtOf = (name: string) => debts.get(data.shops.find((s) => s.name === name)?.id ?? '')

  it('3 павильона по 4 магазина, у каждого магазина есть сотрудник', () => {
    expect(data.pavilions).toHaveLength(3)
    expect(data.shops).toHaveLength(12)
    for (const shop of data.shops) {
      expect(data.employees.some((e) => e.shopId === shop.id)).toBe(true)
    }
  })

  it('все ссылки и суммы корректны, времена не в будущем', () => {
    const pavilionIds = new Set(data.pavilions.map((p) => p.id))
    const shopIds = new Set(data.shops.map((s) => s.id))
    const employeeShop = new Map(data.employees.map((e) => [e.id, e.shopId]))
    for (const shop of data.shops) expect(pavilionIds.has(shop.pavilionId)).toBe(true)
    for (const t of data.transactions) {
      expect(shopIds.has(t.shopId)).toBe(true)
      expect(t.employeeId === undefined || employeeShop.get(t.employeeId) === t.shopId).toBe(true)
      expect(isMoney(t.amount) && t.amount > 0).toBe(true)
      expect(t.createdAt).toBeLessThanOrEqual(now)
      expect(t.cancelledAt ?? 0).toBeLessThanOrEqual(now)
    }
    const ids = [...data.pavilions, ...data.shops, ...data.employees, ...data.transactions].map(
      (x) => x.id,
    )
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('есть все случаи: долг, переплата, без долга, отмена, операции за сегодня', () => {
    expect(debtOf('Ахмад стройматериалы')).toBeGreaterThan(0)
    expect(debtOf('Бобур электрика')).toBe(-20_000)
    expect(debtOf('Сардор краски')).toBe(0)
    expect(data.transactions.some((t) => t.cancelledAt !== undefined)).toBe(true)
    expect(data.transactions.filter((t) => t.createdAt >= startOfToday).length).toBeGreaterThan(0)
    expect(data.transactions.some((t) => t.type === 'payment')).toBe(true)
  })

  it('одинаковый seed — одинаковая история (кроме id)', () => {
    const strip = (d: typeof data) =>
      d.transactions.map((t) => [
        t.type,
        t.amount,
        t.createdAt,
        t.type === 'taken' ? t.product : null,
      ])
    expect(strip(buildDemoData(now))).toStrictEqual(strip(data))
  })
})
