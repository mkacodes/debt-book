import type { ReactNode } from 'react'
import { formatAmount } from '@/shared/lib/money'
import { debtStatus } from '../lib/calc-debt'

interface DebtHeroProps {
  readonly debt: number
  /** Подпись над суммой, если нужна своя («Вам должны всего»). */
  readonly caption?: string
  readonly align?: 'center' | 'start'
  readonly children?: ReactNode
}

/** Тёмная карточка с крупным долгом. Переплата — словом, без минуса. */
export function DebtHero({ debt, caption, align = 'center', children }: DebtHeroProps) {
  const status = debtStatus(debt)
  const title =
    caption ?? (status.kind === 'debt' ? 'Долг' : status.kind === 'overpaid' ? 'Переплата' : '')
  return (
    <section className={`debt-hero debt-hero--${align} debt-hero--${status.kind}`}>
      {title && <span className="debt-hero__caption">{title}</span>}
      {status.kind === 'settled' && !caption ? (
        <span className="debt-hero__amount">Долга нет</span>
      ) : (
        <span className="debt-hero__amount">
          {formatAmount(status.kind === 'settled' ? 0 : status.amount)}{' '}
          <span className="debt-hero__currency">сум</span>
        </span>
      )}
      {children && <div className="debt-hero__note">{children}</div>}
    </section>
  )
}
