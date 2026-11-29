import { beforeEach, describe, expect, it } from 'vitest'
import { clearDb, db } from '@/shared/api'
import { createShop, listShops } from './shop-repo'

beforeEach(async () => {
  await clearDb()
  await db.table('pavilions').put({ id: 'p1', name: 'Павильон 1' })
})

describe('shop-repo', () => {
  it('создаёт магазин с uuid и чистым названием', async () => {
    const shop = await createShop({ pavilionId: 'p1', name: '  Магазин   №14  ' })
    expect(shop.id).toMatch(/^[0-9a-f-]{36}$/)
    expect(shop).toMatchObject({ pavilionId: 'p1', name: 'Магазин №14' })
  })

  it('отказывает без павильона и без названия', async () => {
    await expect(createShop({ pavilionId: 'nope', name: 'X' })).rejects.toThrow('павильон')
    await expect(createShop({ pavilionId: 'p1', name: '  ' })).rejects.toThrow('пустым')
  })

  it('список по алфавиту с учётом чисел', async () => {
    await createShop({ pavilionId: 'p1', name: 'Магазин №14' })
    await createShop({ pavilionId: 'p1', name: 'Магазин №7' })
    expect((await listShops()).map((s) => s.name)).toStrictEqual(['Магазин №7', 'Магазин №14'])
  })
})
