import { useUnit } from 'effector-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { EmployeePicker } from '@/entities/employee'
import { $shopsById } from '@/entities/shop'
import { $shopDebt, addTransactionFx, debtStatus } from '@/entities/transaction'
import { errorMessage } from '@/shared/lib/errors'
import { formatAmount, formatMoney, parseMoney } from '@/shared/lib/money'
import { back } from '@/shared/lib/router'
import { showToast } from '@/shared/lib/toast'
import { IconCheck, MoneyField, Screen } from '@/shared/ui'

const QUICK_AMOUNTS = [10_000, 20_000, 50_000, 100_000] as const
const FORM_ID = 'payment-form'

/** «долг 1 250 000 сум» / «переплата 20 000 сум» / «долга нет» */
function debtText(debt: number): string {
  const status = debtStatus(debt)
  if (status.kind === 'debt') return `долг ${formatMoney(status.amount)}`
  if (status.kind === 'overpaid') return `переплата ${formatMoney(status.amount)}`
  return 'долга нет'
}

export function PaymentPage({ shopId }: { readonly shopId: string }) {
  const [shopsById, debt, add, pending, goBack] = useUnit([
    $shopsById,
    $shopDebt,
    addTransactionFx,
    addTransactionFx.pending,
    back,
  ])
  const [amountText, setAmountText] = useState('')
  const [employeeId, setEmployeeId] = useState<string | null>(null)
  const amount = parseMoney(amountText)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (amount === null) return
    try {
      await add({ type: 'payment', shopId, amount, employeeId: employeeId ?? undefined })
      showToast({ text: `Записано: оплата ${formatMoney(amount)}` })
      goBack()
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    }
  }

  return (
    <Screen
      title="Оплата"
      subtitle={`${shopsById.get(shopId)?.name ?? ''} · ${debtText(debt)}`}
      onBack={goBack}
      footer={
        <button
          type="submit"
          form={FORM_ID}
          className="btn btn--payment btn--big"
          disabled={amount === null || pending}
        >
          <IconCheck size={22} />
          {amount === null ? 'Принять оплату' : `Принять ${formatMoney(amount)}`}
        </button>
      }
    >
      <form id={FORM_ID} className="form" onSubmit={(event) => void submit(event)}>
        <MoneyField
          label="Сумма оплаты"
          tone="payment"
          value={amountText}
          onChange={setAmountText}
          hint={amount !== null && `= ${formatMoney(amount)}`}
        />

        <div className="quick-amounts">
          {QUICK_AMOUNTS.map((value) => (
            <button
              key={value}
              type="button"
              className={`quick ${amount === value ? 'quick--active' : ''}`}
              aria-pressed={amount === value}
              onClick={() => setAmountText(formatAmount(value))}
            >
              {formatAmount(value)}
            </button>
          ))}
        </div>

        <EmployeePicker
          shopId={shopId}
          label="Кто платит (необязательно)"
          value={employeeId}
          onChange={setEmployeeId}
        />

        {amount !== null && (
          <div className="after after--payment">
            <span>После оплаты</span>
            <b>{debtText(debt - amount)}</b>
          </div>
        )}
      </form>
    </Screen>
  )
}
