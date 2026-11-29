import type { ButtonHTMLAttributes } from 'react'

export type ButtonVariant =
  'primary' | 'ink' | 'taken' | 'payment' | 'secondary' | 'danger' | 'ghost' | 'dashed'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant
  readonly size?: 'normal' | 'big'
}

export function Button({
  variant = 'primary',
  size = 'normal',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`btn btn--${variant} btn--${size} ${className}`.trim()}
      {...props}
    />
  )
}
