import { beforeEach, describe, expect, it } from 'vitest'
import { clearDb, db } from '@/shared/api'
import { parseBackup } from '../lib/backup-format'
import { createBackupFile, exportBackup, restoreBackup } from './backup-repo'

beforeEach(async () => {
  await clearDb()
  await db.table('pavilions').put({ id: 'p', name: 'П' })
  await db.table('shops').put({ id: 's', pavilionId: 'p', name: 'S' })
  await db.table('persons').put({ id: 'h', shopId: 's', name: 'H', phone: '' })
  await db.table('transactions').bulkPut([
    { id: 't2', personId: 'h', type: 'payment', amount: 5, createdAt: 2 },
    { id: 't1', personId: 'h', type: 'taken', amount: 10, createdAt: 1, cancelledAt: 3 },
  ])
})

describe('бэкап базы', () => {
  it('экспорт → файл → разбор → восстановление в пустую базу', async () => {
    const before = await exportBackup(100)
    const file = await createBackupFile(new Date(2026, 10, 29).getTime())
    expect(file.name).toBe('backup-2026-11-29.json')

    await clearDb()
    await restoreBackup(parseBackup(await file.blob.text()))
    const after = await exportBackup(100)
    expect(after).toStrictEqual(before)
    expect(after.data.transactions.map((t) => t.id)).toStrictEqual(['t1', 't2'])
  })

  it('восстановление заменяет старые данные', async () => {
    const backup = await exportBackup()
    await db.table('pavilions').put({ id: 'extra', name: 'Лишний' })
    await restoreBackup(backup)
    expect(await db.table('pavilions').count()).toBe(1)
  })

  it('ошибка посередине — база не меняется', async () => {
    const backup = await exportBackup()
    const broken = {
      ...backup,
      data: {
        ...backup.data,
        transactions: [backup.data.transactions[0], backup.data.transactions[0]],
      },
    }
    await expect(restoreBackup(broken as typeof backup)).rejects.toThrow('bulkAdd')
    expect(await db.table('transactions').count()).toBe(2)
    expect(await db.table('shops').count()).toBe(1)
  })
})
