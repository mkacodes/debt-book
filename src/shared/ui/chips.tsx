import type { ReactNode } from 'react'

export interface ChipOption {
  readonly id: string
  readonly label: string
}

interface ChipsProps {
  readonly options: readonly ChipOption[]
  readonly value: string | null
  /** Повторное нажатие на выбранный — снимает выбор (`null`). */
  readonly onChange: (id: string | null) => void
  /** Цвет выбранного: по умолчанию тёмный. */
  readonly tone?: 'ink' | 'taken' | 'payment'
  /** Дополнительный элемент в конце ряда (например, «+ Новый»). */
  readonly extra?: ReactNode
}

export function Chips({ options, value, onChange, tone = 'ink', extra }: ChipsProps) {
  return (
    <div className="chips">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className={`chip ${option.id === value ? `chip--active chip--${tone}` : ''}`}
          aria-pressed={option.id === value}
          onClick={() => onChange(option.id === value ? null : option.id)}
        >
          {option.label}
        </button>
      ))}
      {extra}
    </div>
  )
}
