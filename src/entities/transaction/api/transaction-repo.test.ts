import { beforeEach, describe, expect, it } from 'vitest'
import { clearDb, db } from '@/shared/api'
import {
  addTransaction,
  cancelTransaction,
  findLastActiveTransaction,
  getDebts,
  listProductSuggestions,
  listRecentShopIds,
  listShopTransactions,
  listTransactionsBetween,
} from './transaction-repo'

async function seedShop(id: string, employeeIds: string[] = []) {
  await db.table('shops').put({ id, pavilionId: 'p', name: id, phone: '' })
  for (const e of employeeIds) await db.table('employees').put({ id: e, shopId: id, name: e })
}

beforeEach(async () => {
  await clearDb()
  await seedShop('a', ['ea'])
  await seedShop('b')
})

describe('transaction-repo', () => {
  it('пишет операцию и читает историю магазина, новые сверху', async () => {
    await addTransaction({ type: 'taken', shopId: 'a', amount: 100, product: 'Рис' }, 1)
    await addTransaction({ type: 'payment', shopId: 'a', amount: 40 }, 2)
    await addTransaction({ type: 'payment', shopId: 'b', amount: 5 }, 3)

    const list = await listShopTransactions('a')
    expect(list.map((t) => t.amount)).toStrictEqual([40, 100])
  })

  it('не пишет операцию для несуществующего магазина', async () => {
    await expect(addTransaction({ type: 'payment', shopId: 'x', amount: 1 })).rejects.toThrow(
      'магазин не найден',
    )
  })

  it('не пишет операцию с сотрудником чужого магазина', async () => {
    await expect(
      addTransaction({ type: 'payment', shopId: 'b', employeeId: 'ea', amount: 1 }),
    ).rejects.toThrow('сотрудник')
    await addTransaction({ type: 'payment', shopId: 'a', employeeId: 'ea', amount: 1 })
  })

  it('отмена ставит cancelledAt и только его; повторная отмена — ошибка', async () => {
    const t = await addTransaction({ type: 'taken', shopId: 'a', amount: 100, product: 'Рис' }, 1)
    const cancelled = await cancelTransaction(t.id, 50)
    expect(cancelled).toStrictEqual({ ...t, cancelledAt: 50 })
    expect(await db.table('transactions').get(t.id)).toStrictEqual(cancelled)
    await expect(cancelTransaction(t.id, 60)).rejects.toThrow('уже отменена')
  })

  it('последняя активная операция пропускает отменённые', async () => {
    const first = await addTransaction({ type: 'taken', shopId: 'a', amount: 100 }, 1)
    const second = await addTransaction({ type: 'payment', shopId: 'a', amount: 10 }, 2)
    await addTransaction({ type: 'payment', shopId: 'b', amount: 10 }, 3)

    expect((await findLastActiveTransaction('a'))?.id).toBe(second.id)
    await cancelTransaction(second.id, 4)
    expect((await findLastActiveTransaction('a'))?.id).toBe(first.id)
    await cancelTransaction(first.id, 5)
    expect(await findLastActiveTransaction('a')).toBeUndefined()
  })

  it('долги по магазинам без отменённых, магазин без операций — 0', async () => {
    await addTransaction({ type: 'taken', shopId: 'a', amount: 100 }, 1)
    const p = await addTransaction({ type: 'payment', shopId: 'a', amount: 30 }, 2)
    await cancelTransaction(p.id, 3)
    expect(await getDebts(['a', 'b'])).toStrictEqual(
      new Map([
        ['a', 100],
        ['b', 0],
      ]),
    )
    expect(await getDebts([])).toStrictEqual(new Map())
  })

  it('недавние магазины — по свежести операций, без повторов', async () => {
    await addTransaction({ type: 'payment', shopId: 'a', amount: 1 }, 1)
    await addTransaction({ type: 'payment', shopId: 'b', amount: 1 }, 2)
    await addTransaction({ type: 'payment', shopId: 'a', amount: 1 }, 3)
    expect(await listRecentShopIds(10)).toStrictEqual(['a', 'b'])
    expect(await listRecentShopIds(1)).toStrictEqual(['a'])
  })

  it('операции за период: [from, to)', async () => {
    await addTransaction({ type: 'payment', shopId: 'a', amount: 1 }, 10)
    await addTransaction({ type: 'payment', shopId: 'a', amount: 2 }, 20)
    await addTransaction({ type: 'payment', shopId: 'a', amount: 3 }, 30)
    const list = await listTransactionsBetween(10, 30)
    expect(list.map((t) => t.amount)).toStrictEqual([1, 2])
  })

  it('подсказки товаров: свежие, уникальные без регистра, без отменённых', async () => {
    await addTransaction({ type: 'taken', shopId: 'a', amount: 1, product: 'рис' }, 1)
    await addTransaction({ type: 'taken', shopId: 'a', amount: 1, product: 'Масло' }, 2)
    const meat = await addTransaction({ type: 'taken', shopId: 'b', amount: 1, product: 'Мясо' }, 3)
    await addTransaction({ type: 'taken', shopId: 'b', amount: 1, product: 'Рис' }, 4)
    await cancelTransaction(meat.id, 5)
    expect(await listProductSuggestions(10)).toStrictEqual(['Рис', 'Масло'])
    expect(await listProductSuggestions(1)).toStrictEqual(['Рис'])
  })
})
