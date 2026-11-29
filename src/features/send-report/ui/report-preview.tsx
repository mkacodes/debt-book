import { DebtLabel } from '@/entities/transaction'
import { formatMoney } from '@/shared/lib/money'
import type { DailyReport } from '../lib/build-report'

/** Итоги дня по павильонам — то же, что уйдёт в Excel. */
export function ReportPreview({ report }: { readonly report: DailyReport }) {
  if (report.pavilions.length === 0) return <p className="muted">Магазинов пока нет.</p>
  return (
    <table className="report-table">
      <thead>
        <tr>
          <th>Павильон</th>
          <th>Взято</th>
          <th>Оплачено</th>
          <th>Долг</th>
        </tr>
      </thead>
      <tbody>
        {report.pavilions.map((p) => (
          <tr key={p.pavilionId}>
            <td>{p.pavilionName}</td>
            <td>{formatMoney(p.total.takenToday)}</td>
            <td>{formatMoney(p.total.paidToday)}</td>
            <td>
              <DebtLabel debt={p.total.debt} />
            </td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <td>Итого</td>
          <td>{formatMoney(report.total.takenToday)}</td>
          <td>{formatMoney(report.total.paidToday)}</td>
          <td>
            <DebtLabel debt={report.total.debt} />
          </td>
        </tr>
      </tfoot>
    </table>
  )
}
