import { Dexie } from 'dexie'
import type { V1Employee, V1Shop, V1Transaction } from './migrate-v1'
import { migrateV1 } from './migrate-v1'

export const DB_NAME = 'debt-book'

/** Имена таблиц. Типы строк знают сущности (entities/*), а схему хранения — только этот модуль. */
export const TABLES = ['pavilions', 'shops', 'persons', 'transactions'] as const
export type TableName = (typeof TABLES)[number]

/**
 * База IndexedDB — источник правды для всего приложения.
 * Схема меняется только новой версией (`this.version(N)…`), старые версии не трогать.
 */
export function createDb(name: string = DB_NAME): Dexie {
  const db = new Dexie(name)
  // v1: долг магазина, сотрудники — необязательная пометка.
  db.version(1).stores({
    pavilions: 'id, name',
    shops: 'id, pavilionId, name',
    employees: 'id, shopId',
    transactions: 'id, shopId, [shopId+createdAt], createdAt',
  })
  // v2: Павильон → Магазин → Человек; долг считается по человеку.
  db.version(2)
    .stores({
      pavilions: 'id, name',
      shops: 'id, pavilionId, name',
      persons: 'id, shopId',
      employees: null,
      transactions: 'id, personId, [personId+createdAt], createdAt',
    })
    .upgrade(async (tx) => {
      const [shops, employees, transactions] = await Promise.all([
        tx.table<V1Shop>('shops').toArray(),
        tx.table<V1Employee>('employees').toArray(),
        tx.table<V1Transaction>('transactions').toArray(),
      ])
      const v2 = migrateV1({ shops, employees, transactions })
      await tx.table('shops').clear()
      await tx.table('shops').bulkAdd(v2.shops)
      await tx.table('persons').bulkAdd(v2.persons)
      await tx.table('transactions').clear()
      await tx.table('transactions').bulkAdd(v2.transactions)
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
