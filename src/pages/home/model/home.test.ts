import { allSettled, fork } from 'effector'
import { beforeEach, describe, expect, it } from 'vitest'
import { loadPavilionsFx } from '@/entities/pavilion'
import { loadShopsFx } from '@/entities/shop'
import { clearDb, db } from '@/shared/api'
import { $debts, $recentShopIds, $results, homeOpened, queryChanged } from './home'

beforeEach(async () => {
  await clearDb()
  await db.table('pavilions').put({ id: 'p', name: 'П' })
  await db.table('shops').bulkPut([
    { id: 'a', pavilionId: 'p', name: 'Ахмад', phone: '' },
    { id: 'b', pavilionId: 'p', name: 'Бобур', phone: '' },
  ])
  await db.table('transactions').bulkPut([
    { id: '1', shopId: 'b', type: 'taken', amount: 100, createdAt: 1 },
    { id: '2', shopId: 'a', type: 'taken', amount: 50, createdAt: 2 },
    { id: '3', shopId: 'a', type: 'payment', amount: 80, createdAt: 3 },
  ])
})

describe('главный экран', () => {
  it('недавние магазины с долгами', async () => {
    const scope = fork()
    await allSettled(homeOpened, { scope })
    expect(scope.getState($recentShopIds)).toStrictEqual(['a', 'b'])
    expect(scope.getState($debts).get('a')).toBe(-30)
    expect(scope.getState($debts).get('b')).toBe(100)
  })

  it('поиск по названию с долгами результатов', async () => {
    const scope = fork()
    await allSettled(loadPavilionsFx, { scope })
    await allSettled(loadShopsFx, { scope })
    await allSettled(queryChanged, { scope, params: 'боб' })
    expect(scope.getState($results).map((s) => s.id)).toStrictEqual(['b'])
    expect(scope.getState($debts).get('b')).toBe(100)
  })
})
