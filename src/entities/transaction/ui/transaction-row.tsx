import { formatWhen } from '@/shared/lib/date'
import { formatMoney } from '@/shared/lib/money'
import { describeTransaction } from '../lib/describe-transaction'
import type { Transaction } from '../model/types'

interface TransactionRowProps {
  readonly transaction: Transaction
  readonly employeeName?: string | undefined
}

export function TransactionRow({ transaction, employeeName }: TransactionRowProps) {
  const cancelled = transaction.cancelledAt !== undefined
  const sign = transaction.type === 'taken' ? '+' : '−'
  return (
    <li className={`tx tx--${transaction.type} ${cancelled ? 'tx--cancelled' : ''}`}>
      <div className="tx__main">
        <div className="tx__what">{describeTransaction(transaction)}</div>
        <div className="tx__meta">
          {formatWhen(transaction.createdAt)}
          {employeeName && ` · ${employeeName}`}
          {cancelled && ' · отменено'}
        </div>
      </div>
      <div className="tx__amount">
        {sign}
        {formatMoney(transaction.amount)}
      </div>
    </li>
  )
}
