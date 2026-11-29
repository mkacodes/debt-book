import type { ReactNode } from 'react'
import { IconBack } from './icons'

interface ScreenProps {
  readonly title: string
  readonly subtitle?: ReactNode
  /** Нет — кнопки «Назад» нет (главный экран). */
  readonly onBack?: () => void
  /** Кнопки справа в шапке (позвонить, настройки). */
  readonly actions?: ReactNode
  /** Закреплённая снизу панель с главным действием экрана. */
  readonly footer?: ReactNode
  readonly children: ReactNode
}

export function Screen({ title, subtitle, onBack, actions, footer, children }: ScreenProps) {
  return (
    <div className={`screen ${footer ? 'screen--with-footer' : ''}`}>
      <header className="screen__header">
        {onBack && (
          <button type="button" className="icon-btn" onClick={onBack} aria-label="Назад">
            <IconBack />
          </button>
        )}
        <div className="screen__titles">
          <h1 className={`screen__title ${onBack ? '' : 'screen__title--big'}`}>{title}</h1>
          {subtitle && <div className="screen__subtitle">{subtitle}</div>}
        </div>
        {actions}
      </header>
      <main className="screen__body">{children}</main>
      {footer && <footer className="screen__footer">{footer}</footer>}
    </div>
  )
}
