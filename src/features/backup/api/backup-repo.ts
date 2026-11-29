import { db, TABLES } from '@/shared/api'
import { dayKey } from '@/shared/lib/date'
import { makeBackup } from '../lib/backup-format'
import type { Backup } from '../lib/backup-format'

/** Снимок всей базы. */
export async function exportBackup(now: number = Date.now()): Promise<Backup> {
  return db.transaction('r', [...TABLES], async () => {
    const [pavilions, shops, employees, transactions] = await Promise.all([
      db.table('pavilions').toArray(),
      db.table('shops').toArray(),
      db.table('employees').toArray(),
      db.table('transactions').orderBy('createdAt').toArray(),
    ])
    return makeBackup({ pavilions, shops, employees, transactions }, now)
  })
}

/** Полностью заменяет базу содержимым бэкапа — одной транзакцией: всё или ничего. */
export async function restoreBackup(backup: Backup): Promise<void> {
  await db.transaction('rw', [...TABLES], async () => {
    await Promise.all(TABLES.map((table) => db.table(table).clear()))
    await db.table('pavilions').bulkAdd([...backup.data.pavilions])
    await db.table('shops').bulkAdd([...backup.data.shops])
    await db.table('employees').bulkAdd([...backup.data.employees])
    await db.table('transactions').bulkAdd([...backup.data.transactions])
  })
}

export interface BackupFile {
  readonly name: string
  readonly blob: Blob
}

/** Файл бэкапа для скачивания или отправки в Telegram. */
export async function createBackupFile(now: number = Date.now()): Promise<BackupFile> {
  const backup = await exportBackup(now)
  return {
    name: `backup-${dayKey(new Date(now))}.json`,
    blob: new Blob([JSON.stringify(backup)], { type: 'application/json' }),
  }
}
