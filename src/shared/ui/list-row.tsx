import type { ReactNode } from 'react'
import { IconChevron } from './icons'

interface ListRowProps {
  readonly leading: ReactNode
  readonly title: string
  readonly subtitle?: ReactNode
  readonly trailing?: ReactNode
  readonly onClick: () => void
}

/** Строка списка: значок, название с подписью, сумма справа и стрелка. */
export function ListRow({ leading, title, subtitle, trailing, onClick }: ListRowProps) {
  return (
    <li>
      <button type="button" className="row" onClick={onClick}>
        {leading}
        <span className="row__text">
          <span className="row__title">{title}</span>
          {subtitle && <span className="row__subtitle">{subtitle}</span>}
        </span>
        {trailing}
        <span className="row__chevron">
          <IconChevron size={20} />
        </span>
      </button>
    </li>
  )
}
