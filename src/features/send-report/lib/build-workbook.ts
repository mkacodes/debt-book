import { utils, write } from 'xlsx'
import type { WorkSheet } from 'xlsx'
import type { DailyReport, PavilionReport } from './build-report'
import { toSheetName } from './sheet-name'

const MONEY_FORMAT = '#,##0'
// Отрицательный долг — переплата: число остаётся числом (итоги считаются), но минус не виден.
const DEBT_FORMAT = '#,##0;"переплата "#,##0;0'

const HEADER = [
  'Магазин',
  'Человек',
  'Дали в долг сегодня',
  'Оплатили сегодня',
  'Текущий долг',
] as const
const FIRST_MONEY_COL = 2
const DEBT_COL = 4

function pavilionSheet(pavilion: PavilionReport, dateLabel: string): WorkSheet {
  const { total } = pavilion
  const sheet = utils.aoa_to_sheet([
    [`${pavilion.pavilionName} — ${dateLabel}`],
    [],
    [...HEADER],
    ...pavilion.rows.map((r) => [r.shopName, r.personName, r.takenToday, r.paidToday, r.debt]),
    ['Итого по павильону', '', total.takenToday, total.paidToday, total.debt],
  ])
  const firstDataRow = 3 // 0-based: заголовок, пустая строка, шапка
  const lastRow = firstDataRow + pavilion.rows.length // строка итога
  for (let r = firstDataRow; r <= lastRow; r += 1) {
    for (let c = FIRST_MONEY_COL; c <= DEBT_COL; c += 1) {
      const cell = sheet[utils.encode_cell({ r, c })]
      if (cell) cell.z = c === DEBT_COL ? DEBT_FORMAT : MONEY_FORMAT
    }
  }
  sheet['!cols'] = [{ wch: 18 }, { wch: 24 }, { wch: 20 }, { wch: 18 }, { wch: 22 }]
  return sheet
}

/** Один Excel-файл: лист на каждый павильон, в листе — список людей и итоговая строка. */
export function buildWorkbook(report: DailyReport, dateLabel: string): ArrayBuffer {
  const workbook = utils.book_new()
  const used = new Set<string>()

  for (const pavilion of report.pavilions) {
    utils.book_append_sheet(
      workbook,
      pavilionSheet(pavilion, dateLabel),
      toSheetName(pavilion.pavilionName, used),
    )
  }
  if (report.pavilions.length === 0) {
    utils.book_append_sheet(
      workbook,
      utils.aoa_to_sheet([[`Отчёт за ${dateLabel}`], [], ['Павильонов пока нет']]),
      'Отчёт',
    )
  }

  return write(workbook, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer
}

export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
