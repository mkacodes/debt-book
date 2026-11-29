import { formatMoney } from '@/shared/lib/money'
import { debtStatus } from '../lib/calc-debt'

interface DebtLabelProps {
  readonly debt: number
  readonly size?: 'small' | 'big'
}

/** «Долг 150 000 сум» / «Переплата 5 000 сум» / «Долга нет». Минус не показываем никогда. */
export function DebtLabel({ debt, size = 'small' }: DebtLabelProps) {
  const status = debtStatus(debt)
  const className = `debt debt--${status.kind} debt--${size}`
  switch (status.kind) {
    case 'debt':
      return (
        <span className={className}>
          {size === 'big' && <span className="debt__caption">Долг</span>}
          {formatMoney(status.amount)}
        </span>
      )
    case 'overpaid':
      return (
        <span className={className}>
          <span className="debt__caption">Переплата</span>
          {formatMoney(status.amount)}
        </span>
      )
    case 'settled':
      return <span className={className}>Долга нет</span>
  }
}
