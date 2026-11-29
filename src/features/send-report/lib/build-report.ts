import type { Pavilion } from '@/entities/pavilion'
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
  readonly shopId: string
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
  /** Все операции всех магазинов — долг считается по всей истории. */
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

const byName = <T extends { readonly name: string }>(a: T, b: T) =>
  a.name.localeCompare(b.name, 'ru')

/**
 * Дневной отчёт: по каждому павильону — магазины с «взято сегодня», «оплачено сегодня»
 * и текущим долгом на конец дня, плюс итоги. Отменённые операции не учитываются.
 * Павильоны без магазинов в отчёт не попадают.
 */
export function buildDailyReport({
  pavilions,
  shops,
  transactions,
  range,
}: BuildReportInput): DailyReport {
  const byShop = new Map<string, Transaction[]>()
  for (const t of transactions) {
    if (t.createdAt >= range.to) continue // операции после отчётного дня не влияют на него
    const list = byShop.get(t.shopId)
    if (list) list.push(t)
    else byShop.set(t.shopId, [t])
  }

  const rowFor = (shop: Shop): ReportRow => {
    const list = byShop.get(shop.id) ?? []
    let takenToday = 0
    let paidToday = 0
    for (const t of list) {
      if (t.cancelledAt !== undefined || t.createdAt < range.from) continue
      if (t.type === 'taken') takenToday += t.amount
      else paidToday += t.amount
    }
    return { shopId: shop.id, shopName: shop.name, takenToday, paidToday, debt: calcDebt(list) }
  }

  const report = [...pavilions].sort(byName).flatMap((pavilion): PavilionReport[] => {
    const rows = shops
      .filter((s) => s.pavilionId === pavilion.id)
      .sort(byName)
      .map(rowFor)
    if (rows.length === 0) return []
    return [{ pavilionId: pavilion.id, pavilionName: pavilion.name, rows, total: sum(rows) }]
  })

  return { pavilions: report, total: sum(report.map((p) => p.total)) }
}
