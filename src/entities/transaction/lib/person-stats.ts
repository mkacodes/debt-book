import type { Transaction } from '../model/types'
import { calcDebt } from './calc-debt'

export interface PersonStats {
  /** Текущий долг; отрицательный — переплата. */
  readonly debt: number
  readonly lastTaken?: Transaction
  readonly lastPayment?: Transaction
}

const EMPTY: PersonStats = { debt: 0 }

/** Долг и последние операции каждого человека. Человек без операций — не в карте. */
export function buildPersonStats(transactions: readonly Transaction[]): Map<string, PersonStats> {
  const byPerson = new Map<string, Transaction[]>()
  for (const t of transactions) {
    const list = byPerson.get(t.personId)
    if (list) list.push(t)
    else byPerson.set(t.personId, [t])
  }
  const result = new Map<string, PersonStats>()
  for (const [personId, list] of byPerson) {
    let lastTaken: Transaction | undefined
    let lastPayment: Transaction | undefined
    for (const t of list) {
      if (t.cancelledAt !== undefined) continue
      if (t.type === 'taken') {
        if (!lastTaken || t.createdAt > lastTaken.createdAt) lastTaken = t
      } else if (!lastPayment || t.createdAt > lastPayment.createdAt) {
        lastPayment = t
      }
    }
    result.set(personId, {
      debt: calcDebt(list),
      ...(lastTaken ? { lastTaken } : {}),
      ...(lastPayment ? { lastPayment } : {}),
    })
  }
  return result
}

export function statsOf(stats: ReadonlyMap<string, PersonStats>, personId: string): PersonStats {
  return stats.get(personId) ?? EMPTY
}

export interface GroupTotals {
  /** Сумма долгов людей группы (переплаты вычитаются). */
  readonly debt: number
  /** Сколько людей с долгом > 0. */
  readonly debtors: number
  /** Сколько людей всего. */
  readonly people: number
}

/** Итог по группе людей (магазин, павильон, всё). */
export function totalsFor(
  personIds: readonly string[],
  stats: ReadonlyMap<string, PersonStats>,
): GroupTotals {
  let debt = 0
  let debtors = 0
  for (const id of personIds) {
    const d = statsOf(stats, id).debt
    debt += d
    if (d > 0) debtors += 1
  }
  return { debt, debtors, people: personIds.length }
}

/** Последняя НЕ отменённая операция человека — то, что отменяет «Отменить последнюю». */
export function findLastActive(
  transactions: readonly Transaction[],
  personId: string,
): Transaction | undefined {
  let last: Transaction | undefined
  for (const t of transactions) {
    if (t.personId !== personId || t.cancelledAt !== undefined) continue
    if (!last || t.createdAt > last.createdAt) last = t
  }
  return last
}
