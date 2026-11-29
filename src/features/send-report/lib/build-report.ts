import type { Pavilion } from '@/entities/pavilion'
import type { Person } from '@/entities/person'
import type { Shop } from '@/entities/shop'
import type { Transaction } from '@/entities/transaction'
import { calcDebt } from '@/entities/transaction'

export interface ReportTotals {
  readonly takenToday: number
  readonly paidToday: number
  /** Текущий долг; отрицательный — переплата. */
  readonly debt: number
}

export interface ReportRow extends ReportTotals {
  readonly personId: string
  readonly personName: string
  readonly shopName: string
}

export interface PavilionReport {
  readonly pavilionId: string
  readonly pavilionName: string
  readonly rows: readonly ReportRow[]
  readonly total: ReportTotals
}

export interface DailyReport {
  readonly pavilions: readonly PavilionReport[]
  readonly total: ReportTotals
}

export interface BuildReportInput {
  readonly pavilions: readonly Pavilion[]
  readonly shops: readonly Shop[]
  readonly persons: readonly Person[]
  /** Все операции — долг считается по всей истории. */
  readonly transactions: readonly Transaction[]
  /** Отчётный день: [from, to). */
  readonly range: { readonly from: number; readonly to: number }
}

const ZERO: ReportTotals = { takenToday: 0, paidToday: 0, debt: 0 }

function sum(items: readonly ReportTotals[]): ReportTotals {
  return items.reduce(
    (acc, r) => ({
      takenToday: acc.takenToday + r.takenToday,
      paidToday: acc.paidToday + r.paidToday,
      debt: acc.debt + r.debt,
    }),
    ZERO,
  )
}

const compareNames = (a: string, b: string) => a.localeCompare(b, 'ru', { numeric: true })

/**
 * Дневной отчёт: по каждому павильону — все его люди (с магазином) с «дали в долг сегодня»,
 * «оплатили сегодня» и текущим долгом на конец дня, плюс итоги. Отменённые операции не учитываются.
 */
export function buildDailyReport({
  pavilions,
  shops,
  persons,
  transactions,
  range,
}: BuildReportInput): DailyReport {
  const byPerson = new Map<string, Transaction[]>()
  for (const t of transactions) {
    if (t.createdAt >= range.to) continue // операции после отчётного дня не влияют на него
    const list = byPerson.get(t.personId)
    if (list) list.push(t)
    else byPerson.set(t.personId, [t])
  }
  const shopsById = new Map(shops.map((s) => [s.id, s]))

  const rowFor = (person: Person): ReportRow => {
    const list = byPerson.get(person.id) ?? []
    let takenToday = 0
    let paidToday = 0
    for (const t of list) {
      if (t.cancelledAt !== undefined || t.createdAt < range.from) continue
      if (t.type === 'taken') takenToday += t.amount
      else paidToday += t.amount
    }
    return {
      personId: person.id,
      personName: person.name,
      shopName: shopsById.get(person.shopId)?.name ?? '',
      takenToday,
      paidToday,
      debt: calcDebt(list),
    }
  }

  const report = [...pavilions]
    .sort((a, b) => compareNames(a.name, b.name))
    .map((pavilion): PavilionReport => {
      const rows = persons
        .filter((p) => shopsById.get(p.shopId)?.pavilionId === pavilion.id)
        .map(rowFor)
        .sort(
          (a, b) =>
            compareNames(a.shopName, b.shopName) || compareNames(a.personName, b.personName),
        )
      return { pavilionId: pavilion.id, pavilionName: pavilion.name, rows, total: sum(rows) }
    })

  return { pavilions: report, total: sum(report.map((p) => p.total)) }
}
