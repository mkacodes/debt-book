import { clearDb, db, TABLES } from '@/shared/api'
import type { ImportData } from '../lib/excel-import'

/** В базе нет ни одной записи. */
export async function isDbEmpty(): Promise<boolean> {
  const counts = await Promise.all(TABLES.map((table) => db.table(table).count()))
  return counts.every((count) => count === 0)
}

/**
 * Записывает данные из Excel — только в пустую базу, чтобы загрузка никогда
 * не смешалась с уже введёнными данными. Всё или ничего.
 */
export async function importIntoEmptyDb(data: ImportData): Promise<void> {
  await db.transaction('rw', [...TABLES], async () => {
    if (!(await isDbEmpty())) {
      throw new Error('Загрузить из Excel можно только в пустую базу. Сначала удалите все данные.')
    }
    await db.table('pavilions').bulkAdd(data.pavilions)
    await db.table('shops').bulkAdd(data.shops)
    await db.table('persons').bulkAdd(data.persons)
    await db.table('transactions').bulkAdd(data.transactions)
  })
}

export { clearDb as clearAllData }
