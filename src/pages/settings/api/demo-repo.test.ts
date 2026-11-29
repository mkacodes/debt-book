import { beforeEach, describe, expect, it } from 'vitest'
import { clearDb, db } from '@/shared/api'
import { buildImportData, EXAMPLE_ROWS } from '../lib/excel-import'
import { clearAllData, importIntoEmptyDb, isDbEmpty } from './demo-repo'

beforeEach(clearDb)

describe('загрузка из Excel в базу', () => {
  it('загружается в пустую базу и удаляется', async () => {
    expect(await isDbEmpty()).toBe(true)
    await importIntoEmptyDb(buildImportData(EXAMPLE_ROWS, 1))
    expect(await db.table('persons').count()).toBe(18)
    expect(await isDbEmpty()).toBe(false)

    await clearAllData()
    expect(await isDbEmpty()).toBe(true)
  })

  it('не загружается поверх уже введённых данных', async () => {
    await db.table('pavilions').put({ id: 'real', name: 'Настоящий' })
    await expect(importIntoEmptyDb(buildImportData(EXAMPLE_ROWS, 1))).rejects.toThrow('пустую базу')
    expect(await db.table('pavilions').count()).toBe(1)
    expect(await db.table('persons').count()).toBe(0)
  })
})
