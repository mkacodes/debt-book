import type { Transaction } from '../model/types'
import { calcDebt } from './calc-debt'

export interface TransactionsSummary {
  /** Общий долг всех магазинов (минус переплаты). */
  readonly debt: number
  readonly takenToday: number
  readonly paidToday: number
}

/** Сводка для главного экрана: общий долг и движение за день [from, to). Без отменённых. */
export function summarizeTransactions(
  transactions: readonly Transaction[],
  range: { readonly from: number; readonly to: number },
): TransactionsSummary {
  let takenToday = 0
  let paidToday = 0
  for (const t of transactions) {
    if (t.cancelledAt !== undefined || t.createdAt < range.from || t.createdAt >= range.to) continue
    if (t.type === 'taken') takenToday += t.amount
    else paidToday += t.amount
  }
  return { debt: calcDebt(transactions), takenToday, paidToday }
}

/** Последняя не отменённая оплата (список — в любом порядке). */
export function findLastPayment(transactions: readonly Transaction[]): Transaction | undefined {
  let last: Transaction | undefined
  for (const t of transactions) {
    if (t.type !== 'payment' || t.cancelledAt !== undefined) continue
    if (!last || t.createdAt > last.createdAt) last = t
  }
  return last
}
