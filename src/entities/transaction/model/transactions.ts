import { createEffect, createStore, sample } from 'effector'
import { addTransaction, cancelTransaction, listAllTransactions } from '../api/transaction-repo'
import type { NewTransaction } from '../lib/build-transaction'
import { buildPersonStats } from '../lib/person-stats'
import type { Transaction } from './types'

/**
 * Весь лог операций в памяти: долги людей, магазинов и павильонов считаются из него.
 * Dexie — источник правды: после каждой записи лог перечитывается.
 */
export const loadTransactionsFx = createEffect(listAllTransactions)
export const addTransactionFx = createEffect((input: NewTransaction) => addTransaction(input))
export const cancelTransactionFx = createEffect((id: string) => cancelTransaction(id))

export const $transactions = createStore<readonly Transaction[]>([]).on(
  loadTransactionsFx.doneData,
  (_, list) => list,
)

/** Долг и последние операции каждого человека. Всегда считается, никогда не хранится. */
export const $personStats = $transactions.map((list) => buildPersonStats(list))

sample({ clock: [addTransactionFx.done, cancelTransactionFx.done], target: loadTransactionsFx })
