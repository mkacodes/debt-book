import { DebtHero, DebtLabel } from '@/entities/transaction'
import { formatAmount } from '@/shared/lib/money'
import type { DailyReport } from '../lib/build-report'

/** Итоги дня и разбивка по павильонам — то же, что уйдёт в Excel. */
export function ReportPreview({ report }: { readonly report: DailyReport }) {
  return (
    <>
      <div className="stats">
        <div className="stat">
          <span className="stat__label">Взяли товара</span>
          <span className="stat__value stat__value--taken">
            {formatAmount(report.total.takenToday)}
          </span>
        </div>
        <div className="stat">
          <span className="stat__label">Оплатили</span>
          <span className="stat__value stat__value--payment">
            {formatAmount(report.total.paidToday)}
          </span>
        </div>
      </div>
      <DebtHero debt={report.total.debt} caption="Общий долг" align="start" />

      {report.pavilions.length === 0 ? (
        <p className="empty">Магазинов пока нет.</p>
      ) : (
        <section className="group">
          <h2 className="group__title">По павильонам</h2>
          <ul className="card-list">
            {report.pavilions.map((p) => (
              <li key={p.pavilionId} className="card-list__row">
                <span className="card-list__text">
                  <span className="card-list__name">{p.pavilionName}</span>
                  <span className="card-list__meta">
                    +{formatAmount(p.total.takenToday)} · −{formatAmount(p.total.paidToday)}
                  </span>
                </span>
                <DebtLabel debt={p.total.debt} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
