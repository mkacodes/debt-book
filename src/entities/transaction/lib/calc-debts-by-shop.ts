import type { Transaction } from '../model/types'
import { calcDebt } from './calc-debt'

/** Долг по каждому магазину из смешанного списка операций. Магазин без операций — не в карте. */
export function calcDebtsByShop(transactions: readonly Transaction[]): Map<string, number> {
  const byShop = new Map<string, Transaction[]>()
  for (const transaction of transactions) {
    const list = byShop.get(transaction.shopId)
    if (list) list.push(transaction)
    else byShop.set(transaction.shopId, [transaction])
  }
  return new Map([...byShop].map(([shopId, list]) => [shopId, calcDebt(list)]))
}
