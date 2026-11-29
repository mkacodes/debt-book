import { useId } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  readonly label: string
  readonly value: string
  readonly onChange: (value: string) => void
  /** Кнопки/подсказки справа от поля. */
  readonly addon?: ReactNode
  readonly hint?: ReactNode
}

export function TextField({ label, value, onChange, addon, hint, ...props }: TextFieldProps) {
  const id = useId()
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="field__row">
        <input
          id={id}
          className="field__input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="off"
          {...props}
        />
        {addon}
      </div>
      {hint && <div className="field__hint">{hint}</div>}
    </div>
  )
}
