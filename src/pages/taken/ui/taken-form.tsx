import { useUnit } from 'effector-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { EmployeePicker } from '@/entities/employee'
import {
  $productSuggestions,
  addTransactionFx,
  loadProductSuggestionsFx,
} from '@/entities/transaction'
import { errorMessage } from '@/shared/lib/errors'
import { formatMoney, parseMoney } from '@/shared/lib/money'
import { searchKey } from '@/shared/lib/text'
import { showToast } from '@/shared/lib/toast'
import { Button, MoneyField, TextField } from '@/shared/ui'

interface TakenFormProps {
  readonly shopId: string
  readonly onDone: () => void
}

/** «Взял товар»: что, сколько, на какую сумму, кто. Обязательна только сумма. */
export function TakenForm({ shopId, onDone }: TakenFormProps) {
  const [suggestions, loadSuggestions, add, pending] = useUnit([
    $productSuggestions,
    loadProductSuggestionsFx,
    addTransactionFx,
    addTransactionFx.pending,
  ])
  const [product, setProduct] = useState('')
  const [quantity, setQuantity] = useState('')
  const [amountText, setAmountText] = useState('')
  const [employeeId, setEmployeeId] = useState<string | null>(null)
  const amount = parseMoney(amountText)

  useEffect(() => {
    void loadSuggestions()
  }, [loadSuggestions])

  const query = searchKey(product)
  const visibleSuggestions = suggestions
    .filter((s) => searchKey(s) !== query && searchKey(s).includes(query))
    .slice(0, 8)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (amount === null) return
    try {
      await add({
        type: 'taken',
        shopId,
        amount,
        product,
        quantity,
        employeeId: employeeId ?? undefined,
      })
      showToast({ text: `Записано: взял на ${formatMoney(amount)}` })
      onDone()
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    }
  }

  return (
    <form className="form" onSubmit={(event) => void submit(event)}>
      <TextField
        label="Товар"
        value={product}
        onChange={setProduct}
        placeholder="Рис, масло, мясо…"
      />
      {visibleSuggestions.length > 0 && (
        <div className="chips">
          {visibleSuggestions.map((s) => (
            <button key={s} type="button" className="chip" onClick={() => setProduct(s)}>
              {s}
            </button>
          ))}
        </div>
      )}
      <TextField
        label="Сколько"
        value={quantity}
        onChange={setQuantity}
        placeholder="2 мешка, 5 кг…"
      />
      <MoneyField label="Сумма" value={amountText} onChange={setAmountText} />
      <EmployeePicker shopId={shopId} value={employeeId} onChange={setEmployeeId} />
      <Button type="submit" variant="taken" size="big" disabled={amount === null || pending}>
        {amount === null ? 'Записать' : `Записать долг ${formatMoney(amount)}`}
      </Button>
    </form>
  )
}
