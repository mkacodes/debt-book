import { useUnit } from 'effector-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { EmployeePicker } from '@/entities/employee'
import { addTransactionFx } from '@/entities/transaction'
import { errorMessage } from '@/shared/lib/errors'
import { formatMoney, parseMoney } from '@/shared/lib/money'
import { showToast } from '@/shared/lib/toast'
import { Button, MoneyField } from '@/shared/ui'

const QUICK_AMOUNTS = [10_000, 20_000, 50_000, 100_000] as const

interface PaymentFormProps {
  readonly shopId: string
  readonly onDone: () => void
}

/** Оплата: быстрая кнопка подставляет сумму, большая кнопка внизу — записывает. */
export function PaymentForm({ shopId, onDone }: PaymentFormProps) {
  const [add, pending] = useUnit([addTransactionFx, addTransactionFx.pending])
  const [amountText, setAmountText] = useState('')
  const [employeeId, setEmployeeId] = useState<string | null>(null)
  const amount = parseMoney(amountText)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (amount === null) return
    try {
      await add({ type: 'payment', shopId, amount, employeeId: employeeId ?? undefined })
      showToast({ text: `Записано: оплата ${formatMoney(amount)}` })
      onDone()
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    }
  }

  return (
    <form className="form" onSubmit={(event) => void submit(event)}>
      <div className="quick-amounts">
        {QUICK_AMOUNTS.map((value) => (
          <Button
            key={value}
            variant={amount === value ? 'payment' : 'secondary'}
            size="big"
            onClick={() => setAmountText(String(value))}
          >
            {formatMoney(value).replace(' сум', '')}
          </Button>
        ))}
      </div>
      <MoneyField label="Другая сумма" value={amountText} onChange={setAmountText} />
      <EmployeePicker shopId={shopId} value={employeeId} onChange={setEmployeeId} />
      <Button type="submit" variant="payment" size="big" disabled={amount === null || pending}>
        {amount === null ? 'Принять оплату' : `Принять ${formatMoney(amount)}`}
      </Button>
    </form>
  )
}
