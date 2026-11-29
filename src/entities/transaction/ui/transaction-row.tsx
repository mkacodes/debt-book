import { IconMinus, IconPlus, IconUndo } from '@/shared/ui'
import { formatAmount } from '@/shared/lib/money'
import { describeTransaction } from '../lib/describe-transaction'
import type { Transaction } from '../model/types'

interface TransactionRowProps {
  readonly transaction: Transaction
  /** «14:05» или «вчера, 14:05» — решает тот, кто группирует историю. */
  readonly when: string
  readonly employeeName?: string | undefined
}

export function TransactionRow({ transaction, when, employeeName }: TransactionRowProps) {
  const cancelled = transaction.cancelledAt !== undefined
  const taken = transaction.type === 'taken'
  return (
    <li className={`tx tx--${transaction.type} ${cancelled ? 'tx--cancelled' : ''}`}>
      <span className="tx__icon">
        {cancelled ? (
          <IconUndo size={20} />
        ) : taken ? (
          <IconPlus size={20} />
        ) : (
          <IconMinus size={20} />
        )}
      </span>
      <span className="tx__main">
        <span className="tx__what">{describeTransaction(transaction)}</span>
        <span className="tx__meta">
          {[when, employeeName, cancelled ? 'отменено' : undefined].filter(Boolean).join(' · ')}
        </span>
      </span>
      <span className="tx__amount">
        {taken ? '+' : '−'}
        {formatAmount(transaction.amount)}
      </span>
    </li>
  )
}
