import { formatMoney, parseMoney } from '../lib/money'
import { TextField } from './text-field'

interface MoneyFieldProps {
  readonly label: string
  readonly value: string
  readonly onChange: (value: string) => void
  readonly autoFocus?: boolean
}

/**
 * Поле суммы: цифровая клавиатура + кнопка «000».
 * Понимает «100 000», «100000», «100к». Под полем — как сумма была понята.
 */
export function MoneyField({ label, value, onChange, autoFocus = false }: MoneyFieldProps) {
  const parsed = parseMoney(value)
  const hint =
    value.trim() === '' ? null : parsed === null ? (
      <span className="text-error">Не понял сумму</span>
    ) : (
      <span className="text-strong">= {formatMoney(parsed)}</span>
    )

  return (
    <TextField
      label={label}
      value={value}
      onChange={onChange}
      inputMode="numeric"
      placeholder="0"
      autoFocus={autoFocus}
      className="field__input field__input--money"
      hint={hint}
      addon={
        <button
          type="button"
          className="btn btn--secondary btn--normal field__addon"
          onClick={() => onChange(`${value.trim()}000`)}
          disabled={value.trim() === ''}
        >
          000
        </button>
      }
    />
  )
}
