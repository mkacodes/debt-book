import { isMoney } from '@/shared/lib/money'
import type { Transaction, TransactionType } from '../model/types'

export interface NewTransaction {
  readonly type: TransactionType
  readonly personId: string
  readonly amount: number
}

/** Собирает операцию для записи: id, время, проверка суммы. */
export function buildTransaction(
  input: NewTransaction,
  now: number,
  id: string = crypto.randomUUID(),
): Transaction {
  if (!isMoney(input.amount) || input.amount <= 0) {
    throw new RangeError(`Сумма должна быть целым положительным числом, получено ${input.amount}`)
  }
  return { id, personId: input.personId, type: input.type, amount: input.amount, createdAt: now }
}
