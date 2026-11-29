import { read, utils, write } from 'xlsx'
import { EXAMPLE_ROWS, IMPORT_HEADERS, ImportError } from './excel-import'

/** Модуль с SheetJS — грузится только по нажатию кнопки. */

/** Первый лист Excel-файла → строки ячеек. */
export function readSheetRows(buffer: ArrayBuffer): unknown[][] {
  let firstSheet
  try {
    const workbook = read(buffer, { type: 'array' })
    firstSheet = workbook.Sheets[workbook.SheetNames[0] ?? '']
  } catch {
    throw new ImportError('Не удалось прочитать файл. Нужен Excel-файл (.xlsx).')
  }
  if (!firstSheet) throw new ImportError('В файле нет листов.')
  return utils.sheet_to_json<unknown[]>(firstSheet, { header: 1, raw: true, blankrows: false })
}

/** Пример Excel-файла: заголовок и 18 человек. Его можно загрузить сразу или переписать. */
export function buildExampleXlsx(): ArrayBuffer {
  const sheet = utils.aoa_to_sheet([
    [...IMPORT_HEADERS],
    ...EXAMPLE_ROWS.map((r) => [r.pavilion, r.shop, r.person, r.phone, r.debt]),
  ])
  sheet['!cols'] = [{ wch: 14 }, { wch: 16 }, { wch: 20 }, { wch: 18 }, { wch: 14 }]
  const workbook = utils.book_new()
  utils.book_append_sheet(workbook, sheet, 'Должники')
  return write(workbook, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer
}

export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
