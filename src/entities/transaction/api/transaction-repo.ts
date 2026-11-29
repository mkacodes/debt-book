import { db } from '@/shared/api'
import { buildTransaction } from '../lib/build-transaction'
import type { NewTransaction } from '../lib/build-transaction'
import type { Transaction } from '../model/types'

const transactions = () => db.table<Transaction, string>('transactions')

/** Пишет новую операцию в лог. Человек должен существовать. */
export async function addTransaction(
  input: NewTransaction,
  now: number = Date.now(),
): Promise<Transaction> {
  const transaction = buildTransaction(input, now)
  await db.transaction('rw', ['persons', 'transactions'], async () => {
    const person = await db.table('persons').get(transaction.personId)
    if (!person) throw new Error('Операция: человек не найден')
    await transactions().add(transaction)
  })
  return transaction
}

/**
 * Отмена операции — единственное разрешённое изменение (append-only лог).
 * Повторная отмена — ошибка: время первой отмены не перезаписываем.
 */
export async function cancelTransaction(
  id: string,
  now: number = Date.now(),
): Promise<Transaction> {
  return db.transaction('rw', ['transactions'], async () => {
    const transaction = await transactions().get(id)
    if (!transaction) throw new Error('Отмена: операция не найдена')
    if (transaction.cancelledAt !== undefined) throw new Error('Отмена: операция уже отменена')
    const cancelled: Transaction = { ...transaction, cancelledAt: now }
    await transactions().put(cancelled)
    return cancelled
  })
}

/** Все операции по времени (вместе с отменёнными — для истории). */
export async function listAllTransactions(): Promise<Transaction[]> {
  return transactions().orderBy('createdAt').toArray()
}
