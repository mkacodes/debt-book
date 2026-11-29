import { allSettled, fork } from 'effector'
import { beforeEach, describe, expect, it } from 'vitest'
import { clearDb, db } from '@/shared/api'
import {
  $lastActiveTransaction,
  $productSuggestions,
  $shopDebt,
  $shopTransactions,
  addTransactionFx,
  cancelTransactionFx,
  shopOpened,
} from './shop-transactions'

beforeEach(async () => {
  await clearDb()
  await db.table('shops').bulkPut([
    { id: 'a', pavilionId: 'p', name: 'A', phone: '' },
    { id: 'b', pavilionId: 'p', name: 'B', phone: '' },
  ])
})

describe('модель операций магазина', () => {
  it('открытие магазина загружает операции и долг', async () => {
    await db.table('transactions').bulkPut([
      { id: '1', shopId: 'a', type: 'taken', amount: 100_000, createdAt: 1 },
      { id: '2', shopId: 'a', type: 'payment', amount: 30_000, createdAt: 2 },
      { id: '3', shopId: 'b', type: 'taken', amount: 999, createdAt: 3 },
    ])
    const scope = fork()
    await allSettled(shopOpened, { scope, params: 'a' })

    expect(scope.getState($shopTransactions).map((t) => t.id)).toStrictEqual(['2', '1'])
    expect(scope.getState($shopDebt)).toBe(70_000)
    expect(scope.getState($lastActiveTransaction)?.id).toBe('2')
  })

  it('добавление и отмена перечитывают долг открытого магазина', async () => {
    const scope = fork()
    await allSettled(shopOpened, { scope, params: 'a' })

    await allSettled(addTransactionFx, {
      scope,
      params: { type: 'taken', shopId: 'a', amount: 200_000, product: 'Рис' },
    })
    expect(scope.getState($shopDebt)).toBe(200_000)
    expect(scope.getState($productSuggestions)).toStrictEqual(['Рис'])

    await allSettled(addTransactionFx, {
      scope,
      params: { type: 'payment', shopId: 'a', amount: 50_000 },
    })
    expect(scope.getState($shopDebt)).toBe(150_000)

    const last = scope.getState($lastActiveTransaction)
    expect(last?.type).toBe('payment')
    await allSettled(cancelTransactionFx, { scope, params: last?.id ?? '' })
    expect(scope.getState($shopDebt)).toBe(200_000)
    expect(scope.getState($lastActiveTransaction)?.type).toBe('taken')
    // Отменённая операция остаётся в истории.
    expect(scope.getState($shopTransactions)).toHaveLength(2)
  })

  it('запись в другой магазин не трогает открытый', async () => {
    const scope = fork()
    await allSettled(shopOpened, { scope, params: 'a' })
    await allSettled(addTransactionFx, {
      scope,
      params: { type: 'taken', shopId: 'b', amount: 1_000 },
    })
    expect(scope.getState($shopDebt)).toBe(0)
    expect(scope.getState($shopTransactions)).toStrictEqual([])
  })

  it('ошибка записи не меняет состояние', async () => {
    const scope = fork()
    await allSettled(shopOpened, { scope, params: 'a' })
    const result = await allSettled(addTransactionFx, {
      scope,
      params: { type: 'payment', shopId: 'a', amount: 0 },
    })
    expect(result.status).toBe('fail')
    expect(scope.getState($shopTransactions)).toStrictEqual([])
  })
})
