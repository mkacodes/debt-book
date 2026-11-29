import { describe, expect, it } from 'vitest'
import { buildPersonStats, statsOf } from '@/entities/transaction'
import { isMoney } from '@/shared/lib/money'
import { buildDemoData } from './build-demo-data'

const now = new Date(2026, 10, 29, 15, 0).getTime()
const startOfToday = new Date(2026, 10, 29).getTime()

describe('buildDemoData', () => {
  const data = buildDemoData(now)
  const stats = buildPersonStats(data.transactions)
  const debtOf = (name: string) =>
    statsOf(stats, data.persons.find((p) => p.name === name)?.id ?? '').debt

  it('3 павильона, 9 магазинов, у каждого магазина есть люди', () => {
    expect(data.pavilions).toHaveLength(3)
    expect(data.shops).toHaveLength(9)
    expect(data.persons).toHaveLength(18)
    for (const shop of data.shops) {
      expect(data.persons.some((p) => p.shopId === shop.id)).toBe(true)
    }
  })

  it('все ссылки и суммы корректны, времена не в будущем, id уникальны', () => {
    const pavilionIds = new Set(data.pavilions.map((p) => p.id))
    const shopIds = new Set(data.shops.map((s) => s.id))
    const personIds = new Set(data.persons.map((p) => p.id))
    for (const shop of data.shops) expect(pavilionIds.has(shop.pavilionId)).toBe(true)
    for (const person of data.persons) expect(shopIds.has(person.shopId)).toBe(true)
    for (const t of data.transactions) {
      expect(personIds.has(t.personId)).toBe(true)
      expect(isMoney(t.amount) && t.amount > 0).toBe(true)
      expect(t.createdAt).toBeLessThanOrEqual(now)
      expect(t.cancelledAt ?? 0).toBeLessThanOrEqual(now)
    }
    const ids = [...data.pavilions, ...data.shops, ...data.persons, ...data.transactions].map(
      (x) => x.id,
    )
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('есть все случаи: долг, переплата, всё оплатил, отмена, без оплат, операции за сегодня', () => {
    expect(debtOf('Ахмад ака')).toBeGreaterThan(0)
    expect(debtOf('Бобур')).toBe(-20_000)
    expect(debtOf('Дильшод')).toBe(0)
    expect(debtOf('Нодир')).toBe(450_000)
    expect(data.transactions.some((t) => t.cancelledAt !== undefined)).toBe(true)
    expect(data.transactions.filter((t) => t.createdAt >= startOfToday).length).toBeGreaterThan(0)
  })

  it('одинаковый seed — одинаковая история (кроме id)', () => {
    const strip = (d: typeof data) => d.transactions.map((t) => [t.type, t.amount, t.createdAt])
    expect(strip(buildDemoData(now))).toStrictEqual(strip(data))
  })
})
