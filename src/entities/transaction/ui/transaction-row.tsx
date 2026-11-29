import { formatAmount } from '@/shared/lib/money'
import { IconMinus, IconPlus, IconUndo } from '@/shared/ui'
import type { Transaction } from '../model/types'

interface TransactionRowProps {
  readonly transaction: Transaction
  /** «14:05» — решает тот, кто группирует историю по дням. */
  readonly when: string
}

export function TransactionRow({ transaction, when }: TransactionRowProps) {
  const cancelled = transaction.cancelledAt !== undefined
  const taken = transaction.type === 'taken'
  const meta = [when, transaction.note, cancelled ? 'отменено' : undefined]
    .filter(Boolean)
    .join(' · ')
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
        <span className="tx__what">{taken ? 'Долг' : 'Оплата'}</span>
        <span className="tx__meta">{meta}</span>
      </span>
      <span className="tx__amount">
        {taken ? '+' : '−'}
        {formatAmount(transaction.amount)}
      </span>
    </li>
  )
}
