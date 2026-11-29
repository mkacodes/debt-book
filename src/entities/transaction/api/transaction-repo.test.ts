import { beforeEach, describe, expect, it } from 'vitest'
import { clearDb, db } from '@/shared/api'
import { addTransaction, cancelTransaction, listAllTransactions } from './transaction-repo'

beforeEach(async () => {
  await clearDb()
  await db.table('persons').put({ id: 'a', shopId: 's', name: 'A', phone: '' })
})

describe('transaction-repo', () => {
  it('пишет операции и отдаёт их по времени', async () => {
    await addTransaction({ type: 'payment', personId: 'a', amount: 40 }, 2)
    await addTransaction({ type: 'taken', personId: 'a', amount: 100 }, 1)
    expect((await listAllTransactions()).map((t) => t.amount)).toStrictEqual([100, 40])
  })

  it('не пишет операцию для несуществующего человека', async () => {
    await expect(addTransaction({ type: 'payment', personId: 'x', amount: 1 })).rejects.toThrow(
      'человек не найден',
    )
  })

  it('отмена ставит cancelledAt и только его; повторная отмена — ошибка', async () => {
    const t = await addTransaction({ type: 'taken', personId: 'a', amount: 100 }, 1)
    const cancelled = await cancelTransaction(t.id, 50)
    expect(cancelled).toStrictEqual({ ...t, cancelledAt: 50 })
    expect(await db.table('transactions').get(t.id)).toStrictEqual(cancelled)
    await expect(cancelTransaction(t.id, 60)).rejects.toThrow('уже отменена')
  })
})
