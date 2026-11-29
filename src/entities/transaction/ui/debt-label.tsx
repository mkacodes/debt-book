import { formatAmount } from '@/shared/lib/money'
import { debtStatus } from '../lib/calc-debt'

/** Для списков: сумма и подпись под ней — «долг, сум» / «переплата» / «Долга нет». */
export function DebtLabel({ debt }: { readonly debt: number }) {
  const status = debtStatus(debt)
  if (status.kind === 'settled') return <span className="debt debt--settled">Долга нет</span>
  return (
    <span className={`debt debt--${status.kind}`}>
      <span className="debt__amount">{formatAmount(status.amount)}</span>
      <span className="debt__caption">{status.kind === 'debt' ? 'долг, сум' : 'переплата'}</span>
    </span>
  )
}
