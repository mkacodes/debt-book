import { beforeEach, describe, expect, it } from 'vitest'
import { clearDb, db } from '@/shared/api'
import { clearAllData, isDbEmpty, seedDemoData } from './demo-repo'

beforeEach(clearDb)

describe('демо-данные в базе', () => {
  it('загружаются в пустую базу и удаляются', async () => {
    expect(await isDbEmpty()).toBe(true)
    expect(await seedDemoData()).toBe(18)
    expect(await db.table('pavilions').count()).toBe(3)
    expect(await isDbEmpty()).toBe(false)

    await clearAllData()
    expect(await isDbEmpty()).toBe(true)
  })

  it('не загружаются поверх настоящих данных', async () => {
    await db.table('pavilions').put({ id: 'real', name: 'Настоящий' })
    await expect(seedDemoData()).rejects.toThrow('пустую базу')
    expect(await db.table('pavilions').count()).toBe(1)
    expect(await db.table('shops').count()).toBe(0)
  })
})
