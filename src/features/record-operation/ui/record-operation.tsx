import { useUnit } from 'effector-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { $personsById } from '@/entities/person'
import type { TransactionType } from '@/entities/transaction'
import { $personStats, addTransactionFx, debtText, statsOf } from '@/entities/transaction'
import { errorMessage } from '@/shared/lib/errors'
import { formatAmount, formatMoney, parseMoney } from '@/shared/lib/money'
import { showToast } from '@/shared/lib/toast'
import { IconCheck, MoneyField, Screen } from '@/shared/ui'

const COPY = {
  taken: {
    title: 'Долг',
    field: 'Сумма долга',
    quick: [50_000, 100_000, 200_000, 500_000],
    after: 'Долг станет',
    cta: (amount: string) => `Записать долг ${amount}`,
    ctaEmpty: 'Записать долг',
    toast: (amount: string) => `Записано: долг ${amount}`,
  },
  payment: {
    title: 'Оплата',
    field: 'Сумма оплаты',
    quick: [10_000, 20_000, 50_000, 100_000],
    after: 'После оплаты',
    cta: (amount: string) => `Принять ${amount}`,
    ctaEmpty: 'Принять оплату',
    toast: (amount: string) => `Записано: оплата ${amount}`,
  },
} as const

const FORM_ID = 'record-operation'

interface RecordOperationProps {
  readonly type: TransactionType
  readonly personId: string
  readonly onBack: () => void
  readonly onDone: () => void
}

/** Экран «Долг» / «Оплата»: сумма, быстрые кнопки, каким станет долг, кнопка записи внизу. */
export function RecordOperation({ type, personId, onBack, onDone }: RecordOperationProps) {
  const [personsById, stats, add, pending] = useUnit([
    $personsById,
    $personStats,
    addTransactionFx,
    addTransactionFx.pending,
  ])
  const [amountText, setAmountText] = useState('')
  const amount = parseMoney(amountText)
  const copy = COPY[type]
  const debt = statsOf(stats, personId).debt
  const debtAfter = amount === null ? debt : type === 'taken' ? debt + amount : debt - amount

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (amount === null) return
    try {
      await add({ type, personId, amount })
      showToast({ text: copy.toast(formatMoney(amount)) })
      onDone()
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    }
  }

  return (
    <Screen
      title={copy.title}
      subtitle={`${personsById.get(personId)?.name ?? ''} · ${debtText(debt)}`}
      onBack={onBack}
      footer={
        <button
          type="submit"
          form={FORM_ID}
          className={`btn btn--${type} btn--big`}
          disabled={amount === null || pending}
        >
          <IconCheck size={22} />
          {amount === null ? copy.ctaEmpty : copy.cta(formatMoney(amount))}
        </button>
      }
    >
      <form id={FORM_ID} className="form" onSubmit={(event) => void submit(event)}>
        <MoneyField
          label={copy.field}
          tone={type}
          value={amountText}
          onChange={setAmountText}
          hint={amount !== null && `= ${formatMoney(amount)}`}
        />

        <div className="quick-amounts">
          {copy.quick.map((value) => (
            <button
              key={value}
              type="button"
              className={`quick quick--${type} ${amount === value ? 'quick--active' : ''}`}
              aria-pressed={amount === value}
              onClick={() => setAmountText(formatAmount(value))}
            >
              {formatAmount(value)}
            </button>
          ))}
        </div>

        {amount !== null && (
          <div className={`after after--${type}`}>
            <span>{copy.after}</span>
            <b>{debtText(debtAfter)}</b>
          </div>
        )}
      </form>
    </Screen>
  )
}
