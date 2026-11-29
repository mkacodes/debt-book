import { allSettled, fork } from 'effector'
import { beforeEach, describe, expect, it } from 'vitest'
import { clearDb, db } from '@/shared/api'
import { $shops, $shopsById, createShopFx } from './shops'

beforeEach(async () => {
  await clearDb()
  await db.table('pavilions').put({ id: 'p1', name: 'П1' })
})

describe('модель магазинов', () => {
  it('создание магазина перечитывает список из базы', async () => {
    const scope = fork()
    const result = await allSettled(createShopFx, {
      scope,
      params: { pavilionId: 'p1', name: 'Ахмад' },
    })
    expect(result.status).toBe('done')
    expect(scope.getState($shops).map((s) => s.name)).toStrictEqual(['Ахмад'])
    const shop = scope.getState($shops)[0]
    expect(scope.getState($shopsById).get(shop?.id ?? '')).toStrictEqual(shop)
  })
})
