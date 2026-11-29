import { allSettled, fork } from 'effector'
import { beforeEach, describe, expect, it } from 'vitest'
import { clearDb, db } from '@/shared/api'
import { statsOf } from '../lib/person-stats'
import {
  $personStats,
  $transactions,
  addTransactionFx,
  cancelTransactionFx,
  loadTransactionsFx,
} from './transactions'

beforeEach(async () => {
  await clearDb()
  await db.table('persons').bulkPut([
    { id: 'a', shopId: 's', name: 'A', phone: '' },
    { id: 'b', shopId: 's', name: 'B', phone: '' },
  ])
})

describe('модель операций', () => {
  it('добавление и отмена перечитывают лог и долги', async () => {
    const scope = fork()
    await allSettled(loadTransactionsFx, { scope })

    await allSettled(addTransactionFx, {
      scope,
      params: { type: 'taken', personId: 'a', amount: 200_000 },
    })
    await allSettled(addTransactionFx, {
      scope,
      params: { type: 'payment', personId: 'a', amount: 50_000 },
    })
    await allSettled(addTransactionFx, {
      scope,
      params: { type: 'taken', personId: 'b', amount: 1_000 },
    })
    expect(statsOf(scope.getState($personStats), 'a').debt).toBe(150_000)
    expect(statsOf(scope.getState($personStats), 'b').debt).toBe(1_000)

    const payment = scope.getState($transactions).find((t) => t.type === 'payment')
    await allSettled(cancelTransactionFx, { scope, params: payment?.id ?? '' })
    expect(statsOf(scope.getState($personStats), 'a').debt).toBe(200_000)
    expect(scope.getState($transactions)).toHaveLength(3)
  })

  it('ошибка записи не меняет состояние', async () => {
    const scope = fork()
    const result = await allSettled(addTransactionFx, {
      scope,
      params: { type: 'payment', personId: 'a', amount: 0 },
    })
    expect(result.status).toBe('fail')
    expect(scope.getState($transactions)).toStrictEqual([])
  })
})
