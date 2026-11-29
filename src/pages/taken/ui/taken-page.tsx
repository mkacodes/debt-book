import { useUnit } from 'effector-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { EmployeePicker } from '@/entities/employee'
import { $shopsById } from '@/entities/shop'
import {
  $productSuggestions,
  $shopDebt,
  addTransactionFx,
  debtStatus,
  loadProductSuggestionsFx,
} from '@/entities/transaction'
import { errorMessage } from '@/shared/lib/errors'
import { formatMoney, parseMoney } from '@/shared/lib/money'
import { back } from '@/shared/lib/router'
import { searchKey } from '@/shared/lib/text'
import { showToast } from '@/shared/lib/toast'
import { IconCheck, MoneyField, Screen, TextField } from '@/shared/ui'

const FORM_ID = 'taken-form'

function debtAfter(debt: number): string {
  const status = debtStatus(debt)
  if (status.kind === 'debt') return `Долг станет ${formatMoney(status.amount)}`
  if (status.kind === 'overpaid') return `Останется переплата ${formatMoney(status.amount)}`
  return 'Долга не будет'
}

/** «Взял товар»: что, сколько, на какую сумму, кто. Обязательна только сумма. */
export function TakenPage({ shopId }: { readonly shopId: string }) {
  const [shopsById, debt, suggestions, loadSuggestions, add, pending, goBack] = useUnit([
    $shopsById,
    $shopDebt,
    $productSuggestions,
    loadProductSuggestionsFx,
    addTransactionFx,
    addTransactionFx.pending,
    back,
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
  const chips = suggestions.filter((s) => searchKey(s).includes(query)).slice(0, 8)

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
      goBack()
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    }
  }

  return (
    <Screen
      title="Взял товар"
      subtitle={shopsById.get(shopId)?.name}
      onBack={goBack}
      footer={
        <button
          type="submit"
          form={FORM_ID}
          className="btn btn--taken btn--big"
          disabled={amount === null || pending}
        >
          <IconCheck size={22} />
          {amount === null ? 'Записать долг' : `Записать долг ${formatMoney(amount)}`}
        </button>
      }
    >
      <form id={FORM_ID} className="form" onSubmit={(event) => void submit(event)}>
        {chips.length > 0 && (
          <section className="group">
            <h2 className="group__title">Что взял</h2>
            <div className="chips">
              {chips.map((s) => {
                const active = searchKey(s) === query
                return (
                  <button
                    key={s}
                    type="button"
                    className={`chip ${active ? 'chip--active chip--taken' : ''}`}
                    aria-pressed={active}
                    onClick={() => setProduct(active ? '' : s)}
                  >
                    {s}
                  </button>
                )
              })}
            </div>
          </section>
        )}

        <div className="card form">
          <TextField
            label="Товар"
            value={product}
            onChange={setProduct}
            placeholder="Рис, масло, мясо…"
          />
          <TextField
            label="Сколько"
            value={quantity}
            onChange={setQuantity}
            placeholder="2 мешка, 5 кг…"
          />
        </div>

        <MoneyField
          label="На какую сумму"
          tone="taken"
          value={amountText}
          onChange={setAmountText}
          hint={amount !== null && debtAfter(debt + amount)}
        />

        <EmployeePicker
          shopId={shopId}
          label="Кто взял (необязательно)"
          value={employeeId}
          onChange={setEmployeeId}
        />
      </form>
    </Screen>
  )
}
