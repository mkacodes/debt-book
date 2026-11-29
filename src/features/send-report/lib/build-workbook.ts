import { utils, write } from 'xlsx'
import type { WorkSheet } from 'xlsx'
import type { DailyReport, ReportTotals } from './build-report'
import { toSheetName } from './sheet-name'

const MONEY_FORMAT = '#,##0'
// Отрицательный долг — переплата: число остаётся числом (итоги считаются), но минус не виден.
const DEBT_FORMAT = '#,##0;"переплата "#,##0;0'

const HEADER = ['Магазин', 'Взято сегодня', 'Оплачено сегодня', 'Текущий долг'] as const
const SUMMARY_HEADER = ['Павильон', 'Взято сегодня', 'Оплачено сегодня', 'Текущий долг'] as const
const SUMMARY_SHEET = 'Сводка'

type Row = readonly [string, number, number, number]

const totalsRow = (label: string, t: ReportTotals): Row => [
  label,
  t.takenToday,
  t.paidToday,
  t.debt,
]

function makeSheet(
  title: string,
  header: readonly string[],
  rows: readonly Row[],
  total: Row,
): WorkSheet {
  const sheet = utils.aoa_to_sheet([
    [title],
    [],
    [...header],
    ...rows.map((r) => [...r]),
    [...total],
  ])
  const firstDataRow = 3 // 0-based: заголовок отчёта, пустая строка, шапка
  const lastRow = firstDataRow + rows.length // строка итога
  for (let r = firstDataRow; r <= lastRow; r += 1) {
    for (let c = 1; c <= 3; c += 1) {
      const cell = sheet[utils.encode_cell({ r, c })]
      if (cell) cell.z = c === 3 ? DEBT_FORMAT : MONEY_FORMAT
    }
  }
  sheet['!cols'] = [{ wch: 28 }, { wch: 16 }, { wch: 18 }, { wch: 22 }]
  return sheet
}

/** Excel-файл отчёта: «Сводка» + лист на каждый павильон с итоговой строкой. */
export function buildWorkbook(report: DailyReport, dateLabel: string): ArrayBuffer {
  const workbook = utils.book_new()
  const used = new Set<string>([SUMMARY_SHEET.toLowerCase()])

  utils.book_append_sheet(
    workbook,
    makeSheet(
      `Отчёт за ${dateLabel}`,
      SUMMARY_HEADER,
      report.pavilions.map((p) => totalsRow(p.pavilionName, p.total)),
      totalsRow('Итого', report.total),
    ),
    SUMMARY_SHEET,
  )

  for (const pavilion of report.pavilions) {
    utils.book_append_sheet(
      workbook,
      makeSheet(
        `${pavilion.pavilionName} — ${dateLabel}`,
        HEADER,
        pavilion.rows.map((r) => totalsRow(r.shopName, r)),
        totalsRow('Итого по павильону', pavilion.total),
      ),
      toSheetName(pavilion.pavilionName, used),
    )
  }

  return write(workbook, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer
}

export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
