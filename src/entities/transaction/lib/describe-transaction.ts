import type { Transaction } from '../model/types'

/** «Взял: Рис, 2 мешка» / «Взял товар» / «Оплата». */
export function describeTransaction(transaction: Transaction): string {
  if (transaction.type === 'payment') return 'Оплата'
  const details = [transaction.product, transaction.quantity].filter(Boolean).join(', ')
  return details ? `Взял: ${details}` : 'Взял товар'
}
