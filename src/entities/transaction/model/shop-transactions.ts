import { createEffect, createEvent, createStore, sample } from 'effector'
import {
  addTransaction,
  cancelTransaction,
  findLastActiveTransaction,
  listProductSuggestions,
  listShopTransactions,
} from '../api/transaction-repo'
import type { NewTransaction } from '../lib/build-transaction'
import { calcDebt } from '../lib/calc-debt'
import type { Transaction } from './types'

/** Открыт экран магазина — грузим его операции. */
export const shopOpened = createEvent<string>()

export const loadShopTransactionsFx = createEffect(listShopTransactions)
export const addTransactionFx = createEffect((input: NewTransaction) => addTransaction(input))
export const cancelTransactionFx = createEffect((id: string) => cancelTransaction(id))
export const loadLastActiveFx = createEffect(findLastActiveTransaction)
export const loadProductSuggestionsFx = createEffect(() => listProductSuggestions(12))

export const $openedShopId = createStore<string | null>(null).on(shopOpened, (_, id) => id)

/** Операции открытого магазина, новые сверху (включая отменённые — для истории). */
export const $shopTransactions = createStore<readonly Transaction[]>([]).on(shopOpened, () => [])

// Ответ мог прийти для магазина, с которого уже ушли, — такие отбрасываем.
sample({
  clock: loadShopTransactionsFx.done,
  source: $openedShopId,
  filter: (opened, { params }) => opened === params,
  fn: (_, { result }) => result,
  target: $shopTransactions,
})

/** Текущий долг открытого магазина. Всегда считается, никогда не хранится. */
export const $shopDebt = $shopTransactions.map((list) => calcDebt(list))

/** Что отменит «Отменить последнюю» у открытого магазина. */
export const $lastActiveTransaction = createStore<Transaction | null>(null).on(
  shopOpened,
  () => null,
)

sample({
  clock: loadLastActiveFx.done,
  source: $openedShopId,
  filter: (opened, { params }) => opened === params,
  fn: (_, { result }) => result ?? null,
  target: $lastActiveTransaction,
})

export const $productSuggestions = createStore<readonly string[]>([]).on(
  loadProductSuggestionsFx.doneData,
  (_, list) => list,
)

sample({ clock: shopOpened, target: [loadShopTransactionsFx, loadLastActiveFx] })

// После записи/отмены — перечитываем из базы (Dexie — источник правды).
const changedShopId = sample({
  clock: [addTransactionFx.doneData, cancelTransactionFx.doneData],
  fn: (t) => t.shopId,
})
sample({
  clock: changedShopId,
  source: $openedShopId,
  filter: (opened, changed) => opened === changed,
  fn: (_, shopId) => shopId,
  target: [loadShopTransactionsFx, loadLastActiveFx],
})
sample({ clock: addTransactionFx.done, target: loadProductSuggestionsFx })
