import { Dexie } from 'dexie'
import { db } from '@/shared/api'
import { searchKey } from '@/shared/lib/text'
import { buildTransaction } from '../lib/build-transaction'
import type { NewTransaction } from '../lib/build-transaction'
import { calcDebtsByShop } from '../lib/calc-debts-by-shop'
import type { Transaction } from '../model/types'

const transactions = () => db.table<Transaction, string>('transactions')

/**
 * Пишет новую операцию в лог. Магазин и сотрудник (если указан) должны существовать,
 * сотрудник — из этого же магазина.
 */
export async function addTransaction(
  input: NewTransaction,
  now: number = Date.now(),
): Promise<Transaction> {
  const transaction = buildTransaction(input, now)
  await db.transaction('rw', ['shops', 'employees', 'transactions'], async () => {
    const shop = await db.table('shops').get(transaction.shopId)
    if (!shop) throw new Error('Операция: магазин не найден')
    if (transaction.employeeId !== undefined) {
      const employee = await db.table<{ shopId: string }>('employees').get(transaction.employeeId)
      if (employee?.shopId !== transaction.shopId) {
        throw new Error('Операция: сотрудник не из этого магазина')
      }
    }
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

const byShopNewestFirst = (shopId: string) =>
  transactions()
    .where('[shopId+createdAt]')
    .between([shopId, Dexie.minKey], [shopId, Dexie.maxKey])
    .reverse()

/** Все операции магазина, новые сверху (вместе с отменёнными — для истории). */
export async function listShopTransactions(shopId: string): Promise<Transaction[]> {
  return byShopNewestFirst(shopId).toArray()
}

/** Последняя НЕ отменённая операция магазина — то, что отменяет «Отменить последнюю». */
export async function findLastActiveTransaction(shopId: string): Promise<Transaction | undefined> {
  return byShopNewestFirst(shopId)
    .filter((t) => t.cancelledAt === undefined)
    .first()
}

/** Операции с createdAt в [from, to). */
export async function listTransactionsBetween(from: number, to: number): Promise<Transaction[]> {
  return transactions().where('createdAt').between(from, to, true, false).toArray()
}

export async function listAllTransactions(): Promise<Transaction[]> {
  return transactions().orderBy('createdAt').toArray()
}

/** Id магазинов с самыми свежими операциями, по убыванию свежести. */
export async function listRecentShopIds(limit: number): Promise<string[]> {
  const ids = new Set<string>()
  await transactions()
    .orderBy('createdAt')
    .reverse()
    .until(() => ids.size >= limit)
    .each((t) => {
      ids.add(t.shopId)
    })
  return [...ids].slice(0, limit)
}

/** Текущий долг для указанных магазинов. Магазин без операций получает 0. */
export async function getDebts(shopIds: readonly string[]): Promise<Map<string, number>> {
  if (shopIds.length === 0) return new Map()
  const list = await transactions()
    .where('shopId')
    .anyOf([...shopIds])
    .toArray()
  const debts = calcDebtsByShop(list)
  return new Map(shopIds.map((id) => [id, debts.get(id) ?? 0]))
}

const SUGGESTION_SCAN_LIMIT = 500

/** Подсказки товаров: недавние уникальные названия из истории «Взял». */
export async function listProductSuggestions(limit: number): Promise<string[]> {
  const seen = new Set<string>()
  const result: string[] = []
  const recent = await transactions()
    .orderBy('createdAt')
    .reverse()
    .limit(SUGGESTION_SCAN_LIMIT)
    .toArray()
  for (const t of recent) {
    if (t.type !== 'taken' || !t.product || t.cancelledAt !== undefined) continue
    const key = searchKey(t.product)
    if (seen.has(key)) continue
    seen.add(key)
    result.push(t.product)
    if (result.length >= limit) break
  }
  return result
}
