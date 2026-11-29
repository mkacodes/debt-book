import { clearDb, db, TABLES } from '@/shared/api'
import { buildDemoData } from '../lib/build-demo-data'

/** В базе нет ни одной записи. */
export async function isDbEmpty(): Promise<boolean> {
  const counts = await Promise.all(TABLES.map((table) => db.table(table).count()))
  return counts.every((count) => count === 0)
}

/**
 * Загружает пример — только в пустую базу, чтобы пример никогда не смешался
 * с настоящими данными. Возвращает число магазинов.
 */
export async function seedDemoData(now: number = Date.now()): Promise<number> {
  const data = buildDemoData(now)
  await db.transaction('rw', [...TABLES], async () => {
    if (!(await isDbEmpty())) {
      throw new Error('Пример можно загрузить только в пустую базу. Сначала удалите все данные.')
    }
    await db.table('pavilions').bulkAdd(data.pavilions)
    await db.table('shops').bulkAdd(data.shops)
    await db.table('employees').bulkAdd(data.employees)
    await db.table('transactions').bulkAdd(data.transactions)
  })
  return data.shops.length
}

export { clearDb as clearAllData }
