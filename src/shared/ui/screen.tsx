import type { ReactNode } from 'react'

interface ScreenProps {
  readonly title: string
  readonly subtitle?: ReactNode
  /** Нет — кнопки «Назад» нет (главный экран). */
  readonly onBack?: () => void
  readonly children: ReactNode
}

export function Screen({ title, subtitle, onBack, children }: ScreenProps) {
  return (
    <div className="screen">
      <header className="screen__header">
        {onBack && (
          <button type="button" className="screen__back" onClick={onBack} aria-label="Назад">
            ←
          </button>
        )}
        <div className="screen__titles">
          <h1 className="screen__title">{title}</h1>
          {subtitle && <div className="screen__subtitle">{subtitle}</div>}
        </div>
      </header>
      <main className="screen__body">{children}</main>
    </div>
  )
}
