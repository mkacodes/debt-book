import { describe, expect, it } from 'vitest'
import { buildExampleXlsx, readSheetRows } from './excel-file'
import { EXAMPLE_ROWS, parseImportRows } from './excel-import'

describe('Excel-файл примера', () => {
  it('скачанный пример читается обратно без изменений', () => {
    expect(parseImportRows(readSheetRows(buildExampleXlsx()))).toStrictEqual(EXAMPLE_ROWS)
  })

  it('не Excel — понятная ошибка', () => {
    const bytes = new TextEncoder().encode('\u0000\u0001 not a spreadsheet')
    expect(() => parseImportRows(readSheetRows(bytes.buffer))).toThrow(
      /Скачайте пример|Не удалось прочитать/,
    )
  })
})
