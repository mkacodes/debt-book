import { createEffect, createEvent, createStore, sample } from 'effector'
import { loadPavilionsFx } from '@/entities/pavilion'
import { loadPersonsFx } from '@/entities/person'
import { loadShopsFx } from '@/entities/shop'
import { loadTransactionsFx } from '@/entities/transaction'
import { dayRange } from '@/shared/lib/date'
import { downloadFile } from '@/shared/lib/download'
import { goHome } from '@/shared/lib/router'
import { clearAllData, importIntoEmptyDb, isDbEmpty } from '../api/demo-repo'
import { buildImportData, parseImportRows } from '../lib/excel-import'

export const settingsOpened = createEvent()

const checkEmptyFx = createEffect(isDbEmpty)

export const downloadExampleFx = createEffect(async () => {
  const { buildExampleXlsx, XLSX_MIME } = await import('../lib/excel-file')
  downloadFile('primer-dolgov.xlsx', new Blob([buildExampleXlsx()], { type: XLSX_MIME }))
})

/**
 * Excel → проверка → запись в пустую базу. Начальные долги датируются концом
 * вчерашнего дня, чтобы не попасть в отчёт «дали в долг сегодня».
 * Возвращает число загруженных людей.
 */
export const importExcelFx = createEffect(async (file: File) => {
  const { readSheetRows } = await import('../lib/excel-file')
  const rows = parseImportRows(readSheetRows(await file.arrayBuffer()))
  const startOfToday = dayRange(new Date()).from
  const data = buildImportData(rows, startOfToday - 1)
  await importIntoEmptyDb(data)
  return data.persons.length
})

export const clearAllFx = createEffect(clearAllData)

/** `null` — ещё не проверили. */
export const $dbEmpty = createStore<boolean | null>(null)
  .on(checkEmptyFx.doneData, (_, empty) => empty)
  .on(importExcelFx.done, () => false)
  .on(clearAllFx.done, () => true)

sample({ clock: settingsOpened, target: checkEmptyFx })

// После любой массовой замены — перечитываем данные и уходим на главный экран.
sample({
  clock: [importExcelFx.done, clearAllFx.done],
  target: [loadPavilionsFx, loadShopsFx, loadPersonsFx, loadTransactionsFx, goHome],
})
