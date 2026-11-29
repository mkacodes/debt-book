import { Dexie } from 'dexie'

export const DB_NAME = 'debt-book'

/** Имена таблиц. Типы строк знают сущности (entities/*), а схему хранения — только этот модуль. */
export const TABLES = ['pavilions', 'shops', 'employees', 'transactions'] as const
export type TableName = (typeof TABLES)[number]

/**
 * База IndexedDB — источник правды для всего приложения.
 * Схема меняется только новой версией (`this.version(2)…`), старые версии не трогать.
 */
export function createDb(name: string = DB_NAME): Dexie {
  const db = new Dexie(name)
  db.version(1).stores({
    pavilions: 'id, name',
    shops: 'id, pavilionId, name',
    employees: 'id, shopId',
    transactions: 'id, shopId, [shopId+createdAt], createdAt',
  })
  return db
}

export const db = createDb()

/** Очищает все таблицы. Нужна тестам и восстановлению из бэкапа. */
export async function clearDb(): Promise<void> {
  await db.transaction('rw', [...TABLES], async () => {
    await Promise.all(TABLES.map((table) => db.table(table).clear()))
  })
}
