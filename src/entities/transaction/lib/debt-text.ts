import { formatMoney } from '@/shared/lib/money'
import { debtStatus } from './calc-debt'

/** «долг 1 250 000 сум» / «переплата 20 000 сум» / «долга нет» — для подписей. */
export function debtText(debt: number): string {
  const status = debtStatus(debt)
  if (status.kind === 'debt') return `долг ${formatMoney(status.amount)}`
  if (status.kind === 'overpaid') return `переплата ${formatMoney(status.amount)}`
  return 'долга нет'
}
