import { useId } from 'react'
import type { ReactNode } from 'react'
import { parseMoney } from '../lib/money'

interface MoneyFieldProps {
  readonly label: string
  readonly value: string
  readonly onChange: (value: string) => void
  /** Цвет рамки: оранжевый для «Взял», синий для «Оплата». */
  readonly tone: 'taken' | 'payment'
  /** Строка под суммой, когда сумма понята (например, «Долг станет …»). */
  readonly hint?: ReactNode
  readonly autoFocus?: boolean
}

/**
 * Крупное поле суммы: цифровая клавиатура + кнопка «000».
 * Понимает «100 000», «100000», «100к».
 */
export function MoneyField({
  label,
  value,
  onChange,
  tone,
  hint,
  autoFocus = false,
}: MoneyFieldProps) {
  const id = useId()
  const empty = value.trim() === ''
  const parsed = parseMoney(value)

  return (
    <div className={`money-field money-field--${tone}`}>
      <label className="money-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="money-field__row">
        <input
          id={id}
          className="money-field__input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          inputMode="numeric"
          placeholder="0"
          autoComplete="off"
          autoFocus={autoFocus}
        />
        <span className="money-field__currency">сум</span>
        <button
          type="button"
          className="money-field__zeros"
          onClick={() => onChange(`${value.trim()}000`)}
          disabled={empty}
          aria-label="Добавить три нуля"
        >
          000
        </button>
      </div>
      <div className="money-field__hint">
        {empty ? (
          'Можно так: 100 000, 100000 или 100к'
        ) : parsed === null ? (
          <span className="text-error">Не понял сумму</span>
        ) : (
          hint
        )}
      </div>
    </div>
  )
}
